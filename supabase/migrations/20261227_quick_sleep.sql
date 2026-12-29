-- Serialize shortcuts with cancellation, staff corrections and guarded wake-up.
BEGIN;
CREATE OR REPLACE FUNCTION public.quick_sleep(
  p_digest text, p_version timestamptz, p_action text, p_entry jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  entry public.sleep_logs := jsonb_populate_record(NULL::public.sleep_logs, p_entry);
  saved public.sleep_logs;
  actor jsonb;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = entry.member_id FOR UPDATE;
  actor := public.read_member_session(p_digest, 0, false);
  IF m.id IS NULL OR actor IS NULL OR actor->>'memberId' IS DISTINCT FROM m.id::text THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in again.';
  END IF;

  SELECT * INTO saved FROM public.sleep_logs
    WHERE member_id = m.id AND cycle_date = entry.cycle_date FOR UPDATE;
  IF m.last_wake_cycle_date = entry.cycle_date OR saved.woke_up_at IS NOT NULL
    OR saved.woke_up_local_time IS NOT NULL OR saved.wake_source IS NOT NULL
    OR EXISTS (SELECT FROM public.notification_logs WHERE member_id = m.id
      AND local_date = entry.cycle_date::date AND notification_type = 'WOKE_UP') THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Wake-up already recorded.';
  END IF;

  IF p_action = 'in-bed' AND (saved.in_bed_at IS NOT NULL OR saved.in_bed_local_time IS NOT NULL
    OR (m.last_notified_stage = 'IN_BED_EARLY' AND m.last_notified_cycle_date = entry.cycle_date)
    OR EXISTS (SELECT FROM public.notification_logs WHERE member_id = m.id
      AND local_date = entry.cycle_date::date AND notification_type = 'IN_BED_EARLY')) THEN
    RETURN jsonb_build_object('changed', false);
  END IF;
  IF m.updated_at IS DISTINCT FROM p_version OR entry.in_bed_at IS NULL THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Check-in changed.';
  END IF;

  IF p_action = 'wake-up' AND entry.wake_source = 'button' AND entry.woke_up_at > entry.in_bed_at THEN
    RETURN public.complete_active_check_in(m.discord_id, entry.in_bed_at, p_entry)
      || jsonb_build_object('changed', true);
  END IF;
  IF p_action IS DISTINCT FROM 'in-bed' THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'No matching check-in.';
  END IF;

  INSERT INTO public.sleep_logs AS sl (member_id, cycle_date, timezone, target_bedtime,
    target_wake_time, in_bed_at, in_bed_local_time, status)
  VALUES (m.id, entry.cycle_date, entry.timezone, entry.target_bedtime,
    entry.target_wake_time, entry.in_bed_at, entry.in_bed_local_time, entry.status)
  ON CONFLICT (member_id, cycle_date) DO UPDATE SET
    timezone = excluded.timezone, target_bedtime = excluded.target_bedtime,
    target_wake_time = excluded.target_wake_time, in_bed_at = excluded.in_bed_at,
    in_bed_local_time = excluded.in_bed_local_time, updated_at = statement_timestamp(),
    status = CASE WHEN sl.status = 'metastrike' THEN sl.status ELSE excluded.status END
  WHERE sl.id = saved.id
  RETURNING * INTO saved;
  IF NOT FOUND THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep record changed.';
  END IF;
  INSERT INTO public.notification_logs (member_id, notification_type, local_date, dispatched_at)
    VALUES (m.id, 'IN_BED_EARLY', entry.cycle_date::date, entry.in_bed_at);
  UPDATE public.members SET last_notified_stage = 'IN_BED_EARLY',
    last_notified_cycle_date = entry.cycle_date, updated_at = statement_timestamp()
    WHERE id = m.id;
  RETURN jsonb_build_object('changed', true, 'sleep_log', to_jsonb(saved));
END;
$$;
REVOKE ALL ON FUNCTION public.quick_sleep(text,timestamptz,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quick_sleep(text,timestamptz,text,jsonb) TO service_role;
COMMIT;
