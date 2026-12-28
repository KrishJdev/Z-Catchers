-- Serialize with wake, undo and quick actions on the same member.
BEGIN;
CREATE OR REPLACE FUNCTION public.save_own_bedtime(
  p_discord_id text, p_version timestamptz, p_back_to_bed boolean, p_entry jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  e public.sleep_logs := jsonb_populate_record(NULL::public.sleep_logs, p_entry);
  saved public.sleep_logs;
  receipt timestamptz;
  completed boolean;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = e.member_id FOR UPDATE;
  IF NOT FOUND OR NOT m.is_active OR m.discord_id IS DISTINCT FROM p_discord_id THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.';
  END IF;
  SELECT * INTO saved FROM public.sleep_logs
    WHERE member_id = m.id AND cycle_date = e.cycle_date FOR UPDATE;
  SELECT dispatched_at INTO receipt FROM public.notification_logs
    WHERE member_id = m.id AND local_date = e.cycle_date::date AND notification_type = 'IN_BED_EARLY';
  completed := COALESCE(m.last_wake_cycle_date = e.cycle_date, false)
    OR saved.woke_up_at IS NOT NULL OR saved.woke_up_local_time IS NOT NULL
    OR saved.wake_source IS NOT NULL OR EXISTS (SELECT FROM public.notification_logs
      WHERE member_id = m.id AND local_date = e.cycle_date::date AND notification_type = 'WOKE_UP');

  -- A lost response can be retried even after the member version changed.
  IF NOT completed AND COALESCE(saved.in_bed_at, receipt) IS NOT NULL THEN
    RETURN jsonb_build_object('in_bed_at', COALESCE(saved.in_bed_at, receipt), 'changed', false);
  END IF;
  IF m.updated_at IS DISTINCT FROM p_version OR (completed AND p_back_to_bed IS NOT TRUE)
    OR (NOT completed AND saved.in_bed_local_time IS NOT NULL) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep status changed. Refresh and try again.';
  END IF;
  IF completed THEN
    DELETE FROM public.notification_logs WHERE member_id = m.id AND local_date = e.cycle_date::date
      AND notification_type = 'WOKE_UP';
  END IF;
  INSERT INTO public.sleep_logs AS sl (member_id, cycle_date, timezone, target_bedtime,
    target_wake_time, in_bed_at, in_bed_local_time, status)
  VALUES (m.id, e.cycle_date, e.timezone, e.target_bedtime, e.target_wake_time,
    e.in_bed_at, e.in_bed_local_time, e.status)
  ON CONFLICT (member_id, cycle_date) DO UPDATE SET
    timezone = excluded.timezone, target_bedtime = excluded.target_bedtime,
    target_wake_time = excluded.target_wake_time, in_bed_at = excluded.in_bed_at,
    in_bed_local_time = excluded.in_bed_local_time, updated_at = statement_timestamp(),
    woke_up_at = NULL, woke_up_local_time = NULL, duration_minutes = NULL, wake_source = NULL,
    status = CASE WHEN sl.status = 'metastrike' THEN sl.status ELSE excluded.status END;
  INSERT INTO public.notification_logs (member_id, notification_type, local_date, dispatched_at)
    VALUES (m.id, 'IN_BED_EARLY', e.cycle_date::date, e.in_bed_at)
    ON CONFLICT (member_id, notification_type, local_date) DO UPDATE SET dispatched_at = excluded.dispatched_at;
  UPDATE public.members SET last_notified_stage = 'IN_BED_EARLY',
    last_notified_cycle_date = e.cycle_date, updated_at = statement_timestamp(),
    last_woke_up_at = NULL, last_wake_cycle_date = NULL WHERE id = m.id;
  RETURN jsonb_build_object('in_bed_at', e.in_bed_at, 'changed', true);
END;
$$;
REVOKE ALL ON FUNCTION public.save_own_bedtime(text,timestamptz,boolean,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_own_bedtime(text,timestamptz,boolean,jsonb) TO service_role;

-- Calendar edits may adjust an existing wake without closing a newer session.
CREATE OR REPLACE FUNCTION public.correct_own_wake(
  p_discord_id text, p_version timestamptz, p_sleep_version timestamptz, p_entry jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  e public.sleep_logs := jsonb_populate_record(NULL::public.sleep_logs, p_entry);
  saved public.sleep_logs;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = e.member_id FOR UPDATE;
  IF NOT FOUND OR NOT m.is_active OR m.discord_id IS DISTINCT FROM p_discord_id THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.';
  END IF;
  SELECT * INTO saved FROM public.sleep_logs
    WHERE member_id = m.id AND cycle_date = e.cycle_date FOR UPDATE;
  IF m.updated_at IS DISTINCT FROM p_version OR saved.updated_at IS DISTINCT FROM p_sleep_version
    OR e.wake_source IS DISTINCT FROM 'manual' OR e.woke_up_at IS NULL
    OR saved.in_bed_at IS DISTINCT FROM e.in_bed_at THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep status changed. Refresh and try again.';
  END IF;
  INSERT INTO public.sleep_logs (member_id, cycle_date, timezone, target_bedtime, target_wake_time,
    woke_up_at, woke_up_local_time, wake_source, duration_minutes, status)
  VALUES (m.id, e.cycle_date, e.timezone, e.target_bedtime, e.target_wake_time,
    e.woke_up_at, e.woke_up_local_time, e.wake_source, e.duration_minutes, e.status)
  ON CONFLICT (member_id, cycle_date) DO UPDATE SET
    woke_up_at = excluded.woke_up_at, woke_up_local_time = excluded.woke_up_local_time,
    wake_source = excluded.wake_source, duration_minutes = excluded.duration_minutes,
    updated_at = statement_timestamp()
  RETURNING * INTO saved;
  INSERT INTO public.notification_logs (member_id, notification_type, local_date)
    VALUES (m.id, 'WOKE_UP', e.cycle_date::date)
    ON CONFLICT (member_id, notification_type, local_date) DO NOTHING;
  UPDATE public.members SET last_woke_up_at = e.woke_up_at, last_wake_cycle_date = e.cycle_date,
    last_notified_stage = CASE WHEN last_notified_stage = 'IN_BED_EARLY'
      AND last_notified_cycle_date = e.cycle_date THEN NULL ELSE last_notified_stage END,
    updated_at = statement_timestamp()
    WHERE id = m.id AND (last_wake_cycle_date IS NULL OR last_wake_cycle_date <= e.cycle_date);
  SELECT * INTO m FROM public.members WHERE id = e.member_id;
  RETURN jsonb_build_object('member', to_jsonb(m), 'sleep_log', to_jsonb(saved));
END;
$$;
REVOKE ALL ON FUNCTION public.correct_own_wake(text,timestamptz,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.correct_own_wake(text,timestamptz,timestamptz,jsonb) TO service_role;
COMMIT;
