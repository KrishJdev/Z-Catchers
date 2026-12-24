BEGIN;

CREATE OR REPLACE FUNCTION public.claim_manual_nag(
  p_member_id uuid, p_type text, p_cycle date, p_now timestamptz
) RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  sender_key text := substring(p_type from '^MANUAL_NAG:(?:(?:WIND_DOWN|OVERDUE|WAKE_UP):)?(user_[^:]+)$');
  previous_at timestamptz;
  cooldown constant interval := interval '5 minutes';
BEGIN
  IF sender_key IS NULL THEN
    RAISE EXCEPTION 'Invalid manual nag claim type' USING ERRCODE = '22023';
  END IF;

  -- Serialize the shared claim even when an older app instance still supplies a stage key.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_member_id::text || ':' || (p_cycle - DATE '2000-01-01')::text || ':' || sender_key, 0)
  );

  SELECT max(dispatched_at) INTO previous_at FROM public.notification_logs
    WHERE member_id = p_member_id AND local_date = p_cycle
      AND notification_type IN (
        'MANUAL_NAG:' || sender_key,
        'MANUAL_NAG:WIND_DOWN:' || sender_key,
        'MANUAL_NAG:OVERDUE:' || sender_key,
        'MANUAL_NAG:WAKE_UP:' || sender_key
      );
  IF previous_at > p_now - cooldown THEN
    RETURN ceil(extract(epoch FROM previous_at + cooldown - p_now))::integer;
  END IF;

  -- Write the caller's key so its timestamp-guarded failed-send cleanup can release it.
  INSERT INTO public.notification_logs(member_id, notification_type, local_date, dispatched_at)
    VALUES (p_member_id, p_type, p_cycle, p_now)
    ON CONFLICT (member_id, notification_type, local_date) DO UPDATE
    SET dispatched_at = excluded.dispatched_at;
  RETURN 0;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_manual_nag(uuid,text,date,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_manual_nag(uuid,text,date,timestamptz) TO service_role;

COMMIT;
