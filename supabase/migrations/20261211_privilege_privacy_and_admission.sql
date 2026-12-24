-- Protect new enrollment and persist Discord-keyed admission decisions.
BEGIN;

ALTER TABLE public.members ADD COLUMN admission_recheck boolean NOT NULL DEFAULT false,
  ADD COLUMN verified_discord_handle text;
-- Previously linked profiles retain their admission. New profiles verify again on sign-in.
ALTER TABLE public.members ALTER COLUMN admission_recheck SET DEFAULT true;

-- The older app inserts directly with service_role. The admission RPC runs as
-- its database owner and keeps enrollment open only through the checked path.
REVOKE INSERT ON TABLE public.members FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE public.community_admission_exceptions (
  discord_id text PRIMARY KEY CHECK (discord_id ~ '^[0-9]{1,20}$'),
  approved_at timestamptz NOT NULL DEFAULT statement_timestamp()
);
CREATE TABLE public.community_admission_actions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid NOT NULL,
  actor_discord_id text NOT NULL,
  target_discord_id text NOT NULL,
  action text NOT NULL CHECK (action IN ('approve', 'revoke', 'block', 'lift')),
  recorded_at timestamptz NOT NULL DEFAULT statement_timestamp()
);
ALTER TABLE public.community_admission_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_admission_actions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.community_admission_exceptions, public.community_admission_actions
  FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.lock_community_identity(p_discord_id text)
RETURNS void LANGUAGE sql SET search_path = '' AS $$
  SELECT pg_advisory_xact_lock(hashtextextended('community-admission:' || p_discord_id, 0));
$$;

CREATE FUNCTION public.get_community_admission(p_discord_id text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'blocked', EXISTS (SELECT FROM public.community_admission_blocks WHERE discord_id = p_discord_id),
    'approved', EXISTS (SELECT FROM public.community_admission_exceptions WHERE discord_id = p_discord_id),
    'existing', EXISTS (SELECT FROM public.members WHERE discord_id = p_discord_id
      AND (role = 'owner' OR NOT admission_recheck))
  );
$$;

CREATE FUNCTION public.check_community_admission(p_discord_id text, p_guild_verified boolean, p_returning boolean)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  admission jsonb := public.get_community_admission(p_discord_id);
BEGIN
  IF (admission->>'blocked')::boolean THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This Discord account is blocked. Contact the Owner.';
  END IF;
  IF p_guild_verified IS NOT TRUE AND NOT (admission->>'approved')::boolean
    AND NOT (p_returning AND (admission->>'existing')::boolean) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Join the community Discord server or contact the Owner for access.';
  END IF;
END;
$$;

CREATE FUNCTION public.guard_admission_identity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.discord_id IS NOT DISTINCT FROM OLD.discord_id THEN RETURN NEW; END IF;
    NEW.admission_recheck := true;
    NEW.verified_discord_handle := NULL;
  END IF;
  IF NEW.is_active AND EXISTS (SELECT FROM public.community_admission_blocks WHERE discord_id = NEW.discord_id) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This Discord account is blocked. Contact the Owner.';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER guard_admission_identity BEFORE INSERT OR UPDATE OF discord_id ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.guard_admission_identity();

CREATE FUNCTION public.create_admitted_profile(
  p_discord_id text, p_guild_verified boolean, p_profile jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  profile public.members;
BEGIN
  PERFORM public.lock_community_identity(p_discord_id);
  PERFORM public.check_community_admission(p_discord_id, p_guild_verified, false);
  INSERT INTO public.members (discord_id, discord_username, discord_handle, verified_discord_handle,
    avatar_url, journal_url, bedtime_local, wake_time_local, timezone, weekly_schedule,
    weekend_bedtime_local, weekend_wake_time_local, onboarding_completed, strike_cycle_month)
  VALUES (p_discord_id, p_profile->>'discord_username', p_profile->>'discord_handle',
    p_profile->>'verified_discord_handle', p_profile->>'avatar_url', p_profile->>'journal_url',
    p_profile->>'bedtime_local', p_profile->>'wake_time_local', p_profile->>'timezone',
    p_profile->'weekly_schedule', p_profile->>'weekend_bedtime_local',
    p_profile->>'weekend_wake_time_local', true, p_profile->>'strike_cycle_month')
  RETURNING * INTO profile;
  RETURN to_jsonb(profile);
END;
$$;

CREATE FUNCTION public.create_admitted_member_session(
  p_member_id uuid, p_discord_id text, p_access_version uuid, p_token_digest text,
  p_idle_seconds integer, p_staff_seconds integer, p_member_seconds integer, p_guild_verified boolean
) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.lock_community_identity(p_discord_id);
  PERFORM public.check_community_admission(p_discord_id, p_guild_verified, true);
  RETURN public.create_member_session(p_member_id, p_discord_id, p_access_version, p_token_digest,
    p_idle_seconds, p_staff_seconds, p_member_seconds);
END;
$$;

CREATE FUNCTION public.set_community_admission(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_target_discord_id text, p_action text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target public.members;
  target_id uuid;
  changed boolean;
BEGIN
  IF p_target_discord_id IS NULL OR p_target_discord_id !~ '^[0-9]{1,20}$'
    OR p_action IS NULL OR p_action NOT IN ('approve', 'revoke', 'block', 'lift') THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose an admission action and a verified Discord user ID.';
  END IF;
  PERFORM public.lock_community_identity(p_target_discord_id);
  SELECT id INTO target_id FROM public.members WHERE discord_id = p_target_discord_id;
  IF target_id IS NULL THEN
    PERFORM public.lock_moderation_actor(p_actor_id, p_actor_discord_id, true);
  ELSE
    target := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, target_id, true, false);
    IF target.discord_id IS DISTINCT FROM p_target_discord_id THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The linked Discord account changed. Review the ID again.';
    END IF;
  END IF;
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);

  CASE p_action
    WHEN 'approve' THEN
      INSERT INTO public.community_admission_exceptions (discord_id)
        VALUES (p_target_discord_id) ON CONFLICT DO NOTHING;
    WHEN 'revoke' THEN
      DELETE FROM public.community_admission_exceptions WHERE discord_id = p_target_discord_id;
    WHEN 'block' THEN
      INSERT INTO public.community_admission_blocks (discord_id)
        VALUES (p_target_discord_id) ON CONFLICT DO NOTHING;
    WHEN 'lift' THEN
      DELETE FROM public.community_admission_blocks WHERE discord_id = p_target_discord_id;
  END CASE;
  changed := FOUND;

  IF p_action = 'block' AND target.is_active THEN
    UPDATE public.members SET is_active = false, updated_at = statement_timestamp() WHERE id = target.id;
  ELSIF p_action = 'revoke' AND changed AND target.admission_recheck THEN
    UPDATE public.member_sessions SET revoked_at = clock_timestamp()
      WHERE member_id = target.id AND revoked_at IS NULL;
  END IF;
  IF changed THEN
    INSERT INTO public.community_admission_actions (actor_id, actor_discord_id, target_discord_id, action)
      VALUES (p_actor_id, p_actor_discord_id, p_target_discord_id, p_action);
  END IF;
  RETURN public.get_community_admission(p_target_discord_id);
END;
$$;

-- The old signature remains available during the Phase 2 app to Phase 3 migration window.
CREATE FUNCTION public.set_moderator_with_session(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_target_id uuid, p_expected_role text, p_new_role text,
  p_expected_discord_id text, p_expected_access_version uuid
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target public.members := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, true, false);
BEGIN
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  IF target.discord_id IS DISTINCT FROM p_expected_discord_id
    OR target.access_version IS DISTINCT FROM p_expected_access_version THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'The reviewed account changed. Refresh the roster and review it again.';
  END IF;
  RETURN public.set_moderator(p_actor_id, p_actor_discord_id, p_target_id, p_expected_role, p_new_role);
END;
$$;

CREATE FUNCTION public.record_community_nag_assist(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_target_id uuid, p_cycle_date date
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  already_assisted boolean;
  checked_at timestamptz;
  session public.member_sessions;
BEGIN
  IF p_actor_id = p_target_id THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose another member to help.';
  END IF;
  PERFORM 1 FROM public.members WHERE id IN (p_actor_id, p_target_id)
    ORDER BY (role = 'owner') DESC, id FOR SHARE;
  IF NOT EXISTS (SELECT FROM public.members WHERE id = p_target_id AND is_active) THEN
    RAISE SQLSTATE 'PT404' USING MESSAGE = 'Member not found.';
  END IF;
  SELECT s.* INTO session FROM public.member_sessions s JOIN public.members m ON m.id = s.member_id
    WHERE s.token_digest = p_session_digest AND m.id = p_actor_id AND m.discord_id = p_actor_discord_id
      AND m.is_active AND s.discord_id = m.discord_id AND s.access_version = m.access_version FOR SHARE OF s;
  checked_at := clock_timestamp();
  IF session.token_digest IS NULL OR session.revoked_at IS NOT NULL
    OR session.idle_expires_at <= checked_at OR session.expires_at <= checked_at THEN
    RAISE SQLSTATE 'PT401' USING MESSAGE = 'Sign in with Discord.';
  END IF;
  INSERT INTO public.notification_logs (member_id, notification_type, local_date, dispatched_at)
    VALUES (p_target_id, 'NAG_ASSIST:user_' || p_actor_id, p_cycle_date, statement_timestamp())
    ON CONFLICT (member_id, notification_type, local_date) DO NOTHING;
  already_assisted := NOT FOUND;
  RETURN jsonb_build_object('alreadyAssisted', already_assisted, 'totalAssists', (
    SELECT count(*) FROM public.notification_logs WHERE member_id = p_target_id
      AND local_date = p_cycle_date AND notification_type LIKE 'NAG_ASSIST:%'
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.lock_community_identity(text), public.check_community_admission(text,boolean,boolean),
  public.guard_admission_identity(), public.get_community_admission(text),
  public.create_admitted_profile(text,boolean,jsonb),
  public.create_admitted_member_session(uuid,text,uuid,text,integer,integer,integer,boolean),
  public.set_community_admission(uuid,text,text,integer,text,text),
  public.set_moderator_with_session(uuid,text,text,integer,uuid,text,text,text,uuid),
  public.record_community_nag_assist(uuid,text,text,uuid,date) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_community_admission(text), public.create_admitted_profile(text,boolean,jsonb),
  public.create_admitted_member_session(uuid,text,uuid,text,integer,integer,integer,boolean),
  public.set_community_admission(uuid,text,text,integer,text,text),
  public.set_moderator_with_session(uuid,text,text,integer,uuid,text,text,text,uuid),
  public.record_community_nag_assist(uuid,text,text,uuid,date) TO service_role;

COMMIT;
