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
  -- During rollout, older clients still send a short idle timeout and a fixed cookie.
  IF p_touch AND p_idle_seconds = 2592000 THEN
    session.expires_at := checked_at + make_interval(secs => p_idle_seconds);
    UPDATE public.member_sessions SET idle_expires_at = session.expires_at, expires_at = session.expires_at
      WHERE token_digest = p_token_digest;
  ELSIF p_touch THEN
    UPDATE public.member_sessions SET idle_expires_at = least(expires_at, checked_at + make_interval(secs => p_idle_seconds))
      WHERE token_digest = p_token_digest;
  END IF;

  RETURN jsonb_build_object('memberId', profile.id, 'discordId', session.discord_id, 'role', profile.role,
    'signedInAt', session.signed_in_at, 'expiresAt', session.expires_at);
END;
$$;
