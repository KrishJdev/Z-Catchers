BEGIN;
CREATE TABLE public.reminder_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES public.members ON DELETE CASCADE,
  cycle_date date NOT NULL,
  bedtime timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  changed boolean,
  CONSTRAINT reminder_peer CHECK (member_id <> target_id)
);
ALTER TABLE public.reminder_actions ENABLE ROW LEVEL SECURITY;
CREATE INDEX reminder_expiry ON public.reminder_actions(expires_at);
CREATE FUNCTION public.prune_reminder_actions() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  DELETE FROM public.reminder_actions WHERE expires_at < statement_timestamp() - interval '1 day';
  DELETE FROM public.personal_push_actions WHERE expires_at <= statement_timestamp();
$$;
REVOKE ALL ON FUNCTION public.prune_reminder_actions() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prune_reminder_actions() TO service_role;
REVOKE ALL ON public.reminder_actions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.reminder_actions TO service_role;

-- Lock members in the same order as record_community_nag_assist.
CREATE FUNCTION public.lock_reminder(p_digest text, p_ref uuid, p_peer boolean,
  p_cycle date, p_bedtime timestamptz, p_version timestamptz)
RETURNS public.reminder_actions LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  t public.reminder_actions;
  m public.members;
BEGIN
  SELECT * INTO t FROM public.reminder_actions WHERE id = p_ref;
  PERFORM 1 FROM public.members WHERE id IN (t.member_id, t.target_id)
    ORDER BY (role = 'owner') DESC, id FOR SHARE;
  SELECT * INTO t FROM public.reminder_actions WHERE id = p_ref FOR UPDATE;
  IF NOT FOUND OR (t.member_id <> t.target_id) IS DISTINCT FROM p_peer
    OR t.expires_at <= clock_timestamp() THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Expired reminder.';
  END IF;
  IF (public.read_member_session(p_digest, 0, false)->>'memberId') IS DISTINCT FROM t.member_id::text THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in again.';
  END IF;
  IF t.changed IS NOT NULL THEN RETURN t; END IF;
  SELECT * INTO m FROM public.members WHERE id = t.target_id AND is_active;
  IF NOT FOUND OR m.updated_at IS DISTINCT FROM p_version OR t.cycle_date IS DISTINCT FROM p_cycle
    OR t.bedtime IS DISTINCT FROM p_bedtime OR m.last_wake_cycle_date = t.cycle_date::text
    OR (m.last_notified_cycle_date = t.cycle_date::text AND m.last_notified_stage = 'IN_BED_EARLY')
    OR EXISTS (SELECT FROM public.sleep_logs WHERE member_id = t.target_id AND cycle_date = t.cycle_date::text
      AND (in_bed_at IS NOT NULL OR woke_up_at IS NOT NULL))
    OR EXISTS (SELECT FROM public.notification_logs WHERE member_id = t.target_id AND local_date = t.cycle_date
      AND notification_type IN ('IN_BED_EARLY','WOKE_UP')) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Reminder no longer applies.';
  END IF;
  RETURN t;
END;
$$;
REVOKE ALL ON FUNCTION public.lock_reminder(text,uuid,boolean,date,timestamptz,timestamptz)
  FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.consume_assist(p_digest text, p_ref uuid, p_cycle date,
  p_bedtime timestamptz, p_version timestamptz)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  t public.reminder_actions;
  result jsonb;
BEGIN
  t := public.lock_reminder(p_digest,p_ref,true,p_cycle,p_bedtime,p_version);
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
REVOKE ALL ON FUNCTION public.consume_assist(text,uuid,date,timestamptz,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_assist(text,uuid,date,timestamptz,timestamptz) TO service_role;
COMMIT;
