-- Keep historical corrections separate from the latest wake and reconcile legacy receipts.
BEGIN;

CREATE OR REPLACE FUNCTION public.complete_active_check_in(
  p_discord_id text, p_expected_in_bed_at timestamptz, p_entry jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  entry public.sleep_logs := jsonb_populate_record(NULL::public.sleep_logs, p_entry);
  member public.members;
  saved public.sleep_logs;
  checked_in_at timestamptz;
BEGIN
  SELECT * INTO member FROM public.members WHERE id = entry.member_id FOR UPDATE;
  IF NOT FOUND OR NOT member.is_active OR member.discord_id IS DISTINCT FROM p_discord_id THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.';
  END IF;

  SELECT * INTO saved FROM public.sleep_logs
    WHERE member_id = member.id AND cycle_date = entry.cycle_date FOR UPDATE;
  SELECT dispatched_at INTO checked_in_at FROM public.notification_logs
    WHERE member_id = member.id AND local_date = entry.cycle_date::date AND notification_type = 'IN_BED_EARLY';
  -- The sleep row is authoritative. A stale receipt must never replace its bedtime.
  checked_in_at := COALESCE(saved.in_bed_at, checked_in_at);

  IF (checked_in_at IS NULL AND NOT COALESCE(
      member.last_notified_stage = 'IN_BED_EARLY' AND member.last_notified_cycle_date = entry.cycle_date, false))
    OR (member.last_notified_stage = 'IN_BED_EARLY' AND member.last_notified_cycle_date IS DISTINCT FROM entry.cycle_date)
    OR member.last_wake_cycle_date >= entry.cycle_date
    OR checked_in_at IS DISTINCT FROM p_expected_in_bed_at
    OR (entry.in_bed_at IS NOT NULL AND entry.in_bed_at IS DISTINCT FROM checked_in_at)
    OR saved.woke_up_at IS NOT NULL
    OR EXISTS (SELECT 1 FROM public.notification_logs
      WHERE member_id = member.id AND local_date = entry.cycle_date::date AND notification_type = 'WOKE_UP')
  THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'This check-in changed. Refresh and try again.';
  END IF;

  UPDATE public.notification_logs SET dispatched_at = checked_in_at
    WHERE member_id = member.id AND local_date = entry.cycle_date::date
      AND notification_type = 'IN_BED_EARLY' AND dispatched_at IS DISTINCT FROM checked_in_at;

  INSERT INTO public.sleep_logs AS log (
    member_id, cycle_date, timezone, target_bedtime, target_wake_time, in_bed_at, in_bed_local_time,
    woke_up_at, woke_up_local_time, wake_source, duration_minutes, status
  ) VALUES (
    member.id, entry.cycle_date, entry.timezone, entry.target_bedtime, entry.target_wake_time,
    checked_in_at, entry.in_bed_local_time, entry.woke_up_at, entry.woke_up_local_time,
    entry.wake_source, entry.duration_minutes, entry.status
  )
  ON CONFLICT (member_id, cycle_date) DO UPDATE SET
    in_bed_at = EXCLUDED.in_bed_at, in_bed_local_time = EXCLUDED.in_bed_local_time,
    woke_up_at = EXCLUDED.woke_up_at, woke_up_local_time = EXCLUDED.woke_up_local_time,
    wake_source = EXCLUDED.wake_source, duration_minutes = EXCLUDED.duration_minutes,
    updated_at = statement_timestamp()
  RETURNING * INTO saved;

  UPDATE public.members SET last_woke_up_at = entry.woke_up_at, last_wake_cycle_date = entry.cycle_date,
    last_notified_stage = CASE WHEN last_notified_stage = 'IN_BED_EARLY' THEN NULL ELSE last_notified_stage END,
    updated_at = statement_timestamp()
    WHERE id = member.id RETURNING * INTO member;

  INSERT INTO public.notification_logs (member_id, notification_type, local_date)
    VALUES (member.id, 'WOKE_UP', entry.cycle_date::date);

  RETURN jsonb_build_object('member', to_jsonb(member), 'sleep_log', to_jsonb(saved));
END;
$$;

REVOKE ALL ON FUNCTION public.complete_active_check_in(text,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_active_check_in(text,timestamptz,jsonb) TO service_role;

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
    IF saved.in_bed_at IS NOT NULL AND receipt IS DISTINCT FROM saved.in_bed_at THEN
      UPDATE public.notification_logs SET dispatched_at = saved.in_bed_at
        WHERE member_id = m.id AND local_date = e.cycle_date::date AND notification_type = 'IN_BED_EARLY';
    END IF;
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
  receipt timestamptz;
  newer_open boolean;
  active_start timestamptz;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = e.member_id FOR UPDATE;
  IF NOT FOUND OR NOT m.is_active OR m.discord_id IS DISTINCT FROM p_discord_id THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.';
  END IF;
  SELECT * INTO saved FROM public.sleep_logs
    WHERE member_id = m.id AND cycle_date = e.cycle_date FOR UPDATE;
  SELECT dispatched_at INTO receipt FROM public.notification_logs
    WHERE member_id = m.id AND local_date = e.cycle_date::date AND notification_type = 'IN_BED_EARLY';
  IF m.updated_at IS DISTINCT FROM p_version OR saved.updated_at IS DISTINCT FROM p_sleep_version
    OR e.wake_source IS DISTINCT FROM 'manual' OR e.woke_up_at IS NULL
    OR COALESCE(saved.in_bed_at, receipt) IS DISTINCT FROM e.in_bed_at THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep status changed. Refresh and try again.';
  END IF;
  -- A dated manual submission for the current open check-in still needs the live wake guard.
  newer_open := COALESCE(m.last_notified_stage = 'IN_BED_EARLY'
    AND m.last_notified_cycle_date > e.cycle_date, false);
  IF e.in_bed_at IS NOT NULL AND saved.woke_up_at IS NULL AND saved.woke_up_local_time IS NULL
    AND NOT newer_open AND (m.last_wake_cycle_date IS NULL OR m.last_wake_cycle_date < e.cycle_date)
    AND m.last_notified_stage = 'IN_BED_EARLY' AND m.last_notified_cycle_date = e.cycle_date
    AND NOT EXISTS (SELECT FROM public.notification_logs WHERE member_id = m.id
      AND local_date = e.cycle_date::date AND notification_type = 'WOKE_UP') THEN
    RETURN public.complete_active_check_in(m.discord_id, e.in_bed_at, p_entry);
  END IF;

  INSERT INTO public.sleep_logs (member_id, cycle_date, timezone, target_bedtime, target_wake_time,
    in_bed_at, in_bed_local_time, woke_up_at, woke_up_local_time, wake_source, duration_minutes, status)
  VALUES (m.id, e.cycle_date, e.timezone, e.target_bedtime, e.target_wake_time,
    e.in_bed_at, e.in_bed_local_time, e.woke_up_at, e.woke_up_local_time, e.wake_source, e.duration_minutes, e.status)
  ON CONFLICT (member_id, cycle_date) DO UPDATE SET
    in_bed_at = excluded.in_bed_at, in_bed_local_time = excluded.in_bed_local_time,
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
    WHERE id = m.id AND NOT newer_open AND (last_wake_cycle_date IS NULL OR last_wake_cycle_date <= e.cycle_date);
  SELECT * INTO m FROM public.members WHERE id = e.member_id;
  IF newer_open THEN
    SELECT COALESCE(
      (SELECT in_bed_at FROM public.sleep_logs WHERE member_id = m.id AND cycle_date = m.last_notified_cycle_date),
      (SELECT dispatched_at FROM public.notification_logs WHERE member_id = m.id
        AND local_date = m.last_notified_cycle_date::date AND notification_type = 'IN_BED_EARLY')
    ) INTO active_start;
  END IF;
  RETURN jsonb_build_object('member', to_jsonb(m), 'sleep_log', to_jsonb(saved),
    'newer_open', newer_open, 'active_start', active_start);
END;
$$;
REVOKE ALL ON FUNCTION public.correct_own_wake(text,timestamptz,timestamptz,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.correct_own_wake(text,timestamptz,timestamptz,jsonb) TO service_role;
COMMIT;
