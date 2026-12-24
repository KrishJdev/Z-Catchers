-- Store revocable Discord sessions and make account-status changes atomic.
BEGIN;

ALTER TABLE public.members ADD COLUMN IF NOT EXISTS access_version uuid NOT NULL DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS public.member_sessions (
  token_digest text PRIMARY KEY CHECK (token_digest ~ '^[0-9a-f]{64}$'),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  discord_id text NOT NULL CHECK (discord_id ~ '^[0-9]+$'),
  access_version uuid NOT NULL,
  signed_in_at timestamptz NOT NULL,
  idle_expires_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS member_sessions_member ON public.member_sessions(member_id);
CREATE INDEX IF NOT EXISTS member_sessions_expiration ON public.member_sessions(expires_at);

-- Phase 3 uses the same Discord-keyed block records for admission.
CREATE TABLE IF NOT EXISTS public.community_admission_blocks (
  discord_id text PRIMARY KEY CHECK (discord_id ~ '^[0-9]+$'),
  blocked_at timestamptz NOT NULL DEFAULT statement_timestamp()
);

ALTER TABLE public.member_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_admission_blocks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.member_sessions, public.community_admission_blocks FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.invalidate_changed_member_access()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.is_active IS DISTINCT FROM OLD.is_active OR NEW.role IS DISTINCT FROM OLD.role
    OR NEW.discord_id IS DISTINCT FROM OLD.discord_id THEN
    IF NEW.is_active AND NOT OLD.is_active AND EXISTS (
      SELECT FROM public.community_admission_blocks WHERE discord_id = NEW.discord_id
    ) THEN
      RAISE SQLSTATE 'PT403' USING MESSAGE = 'An Owner must lift the admission block before reactivation.';
    END IF;
    NEW.access_version := gen_random_uuid();
    UPDATE public.member_sessions SET revoked_at = clock_timestamp()
      WHERE member_id = OLD.id AND revoked_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS invalidate_changed_member_access ON public.members;
CREATE TRIGGER invalidate_changed_member_access
  BEFORE UPDATE OF is_active, role, discord_id ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.invalidate_changed_member_access();

CREATE OR REPLACE FUNCTION public.create_member_session(
  p_member_id uuid, p_discord_id text, p_access_version uuid, p_token_digest text,
  p_idle_seconds integer, p_staff_seconds integer, p_member_seconds integer
) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  profile public.members;
  signed_in timestamptz;
  expires timestamptz;
BEGIN
  SELECT * INTO profile FROM public.members WHERE id = p_member_id AND discord_id = p_discord_id
    AND is_active AND access_version = p_access_version FOR SHARE;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT403' USING MESSAGE = 'Your linked profile changed. Sign in again.'; END IF;
  signed_in := clock_timestamp();
  expires := signed_in + make_interval(secs => CASE WHEN profile.role = 'member' THEN p_member_seconds ELSE p_staff_seconds END);
  -- Remove expired rows opportunistically without waiting on active requests for other profiles.
  DELETE FROM public.member_sessions WHERE token_digest IN (
    SELECT token_digest FROM public.member_sessions WHERE expires_at <= signed_in
    ORDER BY expires_at LIMIT 100 FOR UPDATE SKIP LOCKED
  );
  INSERT INTO public.member_sessions (token_digest, member_id, discord_id, access_version, signed_in_at,
    idle_expires_at, expires_at)
  VALUES (p_token_digest, profile.id, profile.discord_id, profile.access_version, signed_in,
    least(expires, signed_in + make_interval(secs => p_idle_seconds)), expires);
  RETURN expires;
END;
$$;

CREATE OR REPLACE FUNCTION public.read_member_session(p_token_digest text, p_idle_seconds integer, p_touch boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  profile public.members;
  session public.member_sessions;
  checked_at timestamptz;
BEGIN
  SELECT m.* INTO profile FROM public.members m JOIN public.member_sessions s ON s.member_id = m.id
    WHERE s.token_digest = p_token_digest AND s.revoked_at IS NULL AND m.is_active
      AND m.discord_id = s.discord_id AND m.access_version = s.access_version FOR SHARE OF m;
  IF NOT FOUND THEN RETURN NULL; END IF;

  SELECT * INTO session FROM public.member_sessions WHERE token_digest = p_token_digest FOR UPDATE;
  checked_at := clock_timestamp();
  IF session.token_digest IS NULL OR session.revoked_at IS NOT NULL
    OR session.idle_expires_at <= checked_at OR session.expires_at <= checked_at THEN
    RETURN NULL;
  END IF;
  IF p_touch THEN
    UPDATE public.member_sessions SET idle_expires_at = least(expires_at, checked_at + make_interval(secs => p_idle_seconds))
      WHERE token_digest = p_token_digest;
  END IF;

  RETURN jsonb_build_object('memberId', profile.id, 'discordId', session.discord_id, 'role', profile.role,
    'signedInAt', session.signed_in_at);
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_member_session(p_token_digest text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.member_sessions SET revoked_at = clock_timestamp()
    WHERE token_digest = p_token_digest AND revoked_at IS NULL;
$$;

CREATE OR REPLACE FUNCTION public.require_recent_staff_session(
  p_actor_id uuid, p_session_digest text, p_recent_seconds integer
) RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  session public.member_sessions;
  checked_at timestamptz;
BEGIN
  -- The caller has already locked the live actor and target.
  SELECT * INTO session FROM public.member_sessions
    WHERE token_digest = p_session_digest AND member_id = p_actor_id FOR SHARE;
  checked_at := clock_timestamp();
  IF session.token_digest IS NULL OR session.revoked_at IS NOT NULL
    OR session.idle_expires_at <= checked_at OR session.expires_at <= checked_at THEN
    RAISE SQLSTATE 'PT401' USING MESSAGE = 'Sign in with your linked Discord account.';
  END IF;
  IF p_recent_seconds IS NULL OR p_recent_seconds NOT BETWEEN 1 AND 3600
    OR session.signed_in_at + make_interval(secs => p_recent_seconds) <= checked_at THEN
    RAISE SQLSTATE 'PT428' USING MESSAGE = 'Sign in again with Discord to confirm this action.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_member_active(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_target_id uuid, p_expected_active boolean, p_expected_access_version uuid, p_active boolean
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target public.members;
BEGIN
  IF p_expected_active IS NULL OR p_active IS NULL OR p_expected_access_version IS NULL
    OR p_expected_active = p_active THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose a change to the reviewed account status.';
  END IF;
  target := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, false);
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  IF target.is_active IS DISTINCT FROM p_expected_active OR target.access_version <> p_expected_access_version THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Account access changed. Refresh the roster and review it again.';
  END IF;
  -- The member trigger checks admission blocks and revokes sessions in this same transaction.
  UPDATE public.members SET is_active = p_active, updated_at = statement_timestamp()
    WHERE id = target.id RETURNING * INTO target;
  INSERT INTO public.moderation_actions (actor_id, target_id, action)
    VALUES (p_actor_id, target.id, CASE WHEN p_active THEN 'reactivate_member' ELSE 'deactivate_member' END);
  RETURN to_jsonb(target);
END;
$$;

CREATE OR REPLACE FUNCTION public.set_moderator_with_session(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_target_id uuid, p_expected_role text, p_new_role text
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, true, false);
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  RETURN public.set_moderator(p_actor_id, p_actor_discord_id, p_target_id, p_expected_role, p_new_role);
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_member_with_session(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer, p_target_id uuid
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, true, false);
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  RETURN public.moderate_roster_member(p_actor_id, p_actor_discord_id, p_target_id, 'delete_member');
END;
$$;

REVOKE ALL ON FUNCTION public.invalidate_changed_member_access(),
  public.require_recent_staff_session(uuid,text,integer),
  public.create_member_session(uuid,text,uuid,text,integer,integer,integer),
  public.read_member_session(text,integer,boolean),
  public.revoke_member_session(text),
  public.set_member_active(uuid,text,text,integer,uuid,boolean,uuid,boolean),
  public.set_moderator_with_session(uuid,text,text,integer,uuid,text,text),
  public.delete_member_with_session(uuid,text,text,integer,uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_member_session(uuid,text,uuid,text,integer,integer,integer),
  public.read_member_session(text,integer,boolean),
  public.revoke_member_session(text),
  public.set_member_active(uuid,text,text,integer,uuid,boolean,uuid,boolean),
  public.set_moderator_with_session(uuid,text,text,integer,uuid,text,text),
  public.delete_member_with_session(uuid,text,text,integer,uuid)
  TO service_role;

COMMIT;
