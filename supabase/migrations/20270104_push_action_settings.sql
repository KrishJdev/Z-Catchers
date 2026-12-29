BEGIN;

CREATE TABLE IF NOT EXISTS public.push_action_settings (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  personal boolean NOT NULL DEFAULT false,
  community boolean NOT NULL DEFAULT false,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0)
);
-- For cutover, set these session values to the verified live settings before applying.
INSERT INTO public.push_action_settings (personal, community)
VALUES (current_setting('app.personal_push_actions', true) IS NOT DISTINCT FROM 'true',
        current_setting('app.community_push_actions', true) IS NOT DISTINCT FROM 'true')
ON CONFLICT (singleton) DO NOTHING;
ALTER TABLE public.push_action_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.push_action_settings FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.push_action_settings TO service_role;

CREATE OR REPLACE FUNCTION public.set_push_action_flag(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_flag text, p_enabled boolean, p_expected_revision integer
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  saved public.push_action_settings;
  old_value boolean;
BEGIN
  IF p_flag IS NULL OR p_flag NOT IN ('personal','community') OR p_enabled IS NULL
     OR p_expected_revision IS NULL OR p_expected_revision < 0 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Supply a push action, setting and revision.';
  END IF;
  PERFORM public.lock_moderation_actor(p_actor_id, p_actor_discord_id, true);
  -- Match ticket consumption: member, session, then settings. Check freshness after any wait.
  PERFORM 1 FROM public.member_sessions
    WHERE token_digest = p_session_digest AND member_id = p_actor_id FOR SHARE;
  SELECT * INTO STRICT saved FROM public.push_action_settings WHERE singleton FOR UPDATE;
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  IF saved.revision <> p_expected_revision THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Review the updated push settings.';
  END IF;
  old_value := CASE WHEN p_flag = 'personal' THEN saved.personal ELSE saved.community END;
  IF old_value <> p_enabled THEN
    UPDATE public.push_action_settings SET
      personal = CASE WHEN p_flag = 'personal' THEN p_enabled ELSE personal END,
      community = CASE WHEN p_flag = 'community' THEN p_enabled ELSE community END,
      revision = revision + 1
    WHERE singleton RETURNING * INTO saved;
    INSERT INTO public.moderation_actions (actor_id, actor_discord_id, target_id, action, details)
      VALUES (p_actor_id, p_actor_discord_id, NULL, 'set_push_action_flag',
        jsonb_build_object('flag', p_flag, 'old', old_value, 'new', p_enabled, 'revision', saved.revision));
  END IF;
  RETURN to_jsonb(saved) - 'singleton';
END;
$$;
REVOKE ALL ON FUNCTION public.set_push_action_flag(uuid,text,text,integer,text,boolean,integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_push_action_flag(uuid,text,text,integer,text,boolean,integer)
  TO service_role;

-- Lock settings after member locks, holding the shared lock through the write.
CREATE OR REPLACE FUNCTION public.consume_personal_push(p_digest text, p_ref uuid, p_action text, p_entry jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  ticket public.personal_push_actions;
  result jsonb;
BEGIN
  SELECT * INTO ticket FROM public.personal_push_actions WHERE id = p_ref;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Unknown action.'; END IF;
  -- Take the member lock first, in the same order as account deletion.
  PERFORM 1 FROM public.members WHERE id = ticket.member_id AND is_active FOR UPDATE;
  IF NOT FOUND OR (public.read_member_session(p_digest, 0, false)->>'memberId')
      IS DISTINCT FROM ticket.member_id::text THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in again.';
  END IF;
  PERFORM 1 FROM public.push_action_settings WHERE singleton AND personal FOR SHARE;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT503' USING MESSAGE = 'Action disabled.'; END IF;
  SELECT * INTO ticket FROM public.personal_push_actions WHERE id = p_ref FOR UPDATE;
  IF NOT FOUND OR ticket.expires_at <= clock_timestamp() OR ticket.action IS DISTINCT FROM p_action THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Review sleep status.';
  END IF;
  IF ticket.changed IS NOT NULL THEN RETURN jsonb_build_object('changed', ticket.changed); END IF;
  IF ticket.member_id IS DISTINCT FROM (p_entry->>'member_id')::uuid
    OR ticket.cycle_date IS DISTINCT FROM (p_entry->>'cycle_date')::date
    OR (p_action = 'wake-up' AND ticket.expected_in_bed_at IS DISTINCT FROM (p_entry->>'in_bed_at')::timestamptz) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep cycle changed.';
  END IF;
  result := public.quick_sleep(p_digest, ticket.member_version, p_action, p_entry);
  UPDATE public.personal_push_actions SET changed = (result->>'changed')::boolean WHERE id = p_ref;
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_assist(p_digest text, p_ref uuid, p_cycle date,
  p_bedtime timestamptz, p_version timestamptz)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  t public.reminder_actions;
  result jsonb;
BEGIN
  t := public.lock_reminder(p_digest,p_ref,true,p_cycle,p_bedtime,p_version);
  PERFORM 1 FROM public.push_action_settings WHERE singleton AND community FOR SHARE;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT503' USING MESSAGE = 'Action disabled.'; END IF;
  IF t.changed IS NULL THEN
    IF clock_timestamp() < t.bedtime THEN RAISE SQLSTATE 'PT409'; END IF;
    result := public.record_community_nag_assist(t.member_id,
      (SELECT discord_id FROM public.members WHERE id = t.member_id),p_digest,t.target_id,t.cycle_date);
    t.changed := NOT (result->>'alreadyAssisted')::boolean;
    UPDATE public.reminder_actions SET changed = t.changed WHERE id = t.id;
  END IF;
  RETURN jsonb_build_object('changed',t.changed);
END;
$$;

COMMIT;
