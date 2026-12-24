-- Keep correction evidence in the staff write transaction.
BEGIN;

CREATE OR REPLACE FUNCTION public.require_staff_correction_reason(p_reason text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE
  reason text := regexp_replace(p_reason, '^[[:space:]]+|[[:space:]]+$', '', 'g');
BEGIN
  IF reason IS NULL OR char_length(reason) NOT BETWEEN 1 AND 500 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Enter a reason of 1–500 characters.';
  END IF;
  RETURN reason;
END;
$$;

CREATE OR REPLACE FUNCTION public.staff_sleep_audit_state(m public.members, p_cycle date)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT jsonb_build_object('pending_effective_at', m.pending_effective_at,
    'checked_in_at', COALESCE(s.in_bed_at, (
      SELECT dispatched_at FROM public.notification_logs
      WHERE member_id = m.id AND local_date = p_cycle AND notification_type = 'IN_BED_EARLY')),
    'woke_up_at', COALESCE(s.woke_up_at, (
      SELECT dispatched_at FROM public.notification_logs
      WHERE member_id = m.id AND local_date = p_cycle AND notification_type = 'WOKE_UP')))
  FROM (SELECT 1) AS cycle
  LEFT JOIN public.sleep_logs AS s ON s.member_id = m.id AND s.cycle_date = p_cycle::text;
$$;

ALTER TABLE public.moderation_actions ADD COLUMN IF NOT EXISTS reason text;

CREATE OR REPLACE FUNCTION public.moderate_sleep(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_action text, p_cycle date, p_now timestamptz,
  p_expected_updated_at timestamptz, p_entry jsonb DEFAULT NULL, p_guarded boolean DEFAULT false,
  p_expected_in_bed_at timestamptz DEFAULT NULL, p_expected_sleep_updated_at timestamptz DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  saved public.sleep_logs;
  entry public.sleep_logs;
  checked_in_at timestamptz;
  receipt text;
  result jsonb;
  before_state jsonb;
  audit_reason text;
BEGIN
  m := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, true);
  IF NOT m.is_active THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is inactive.';
  END IF;
  IF m.updated_at IS DISTINCT FROM p_expected_updated_at THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'This profile changed. Refresh and try again.';
  END IF;

  -- Existing app releases can complete their already-open staff requests during the migration window.
  IF p_entry ? 'staff_reason' THEN
    audit_reason := public.require_staff_correction_reason(p_entry->>'staff_reason');
    p_entry := p_entry - 'staff_reason';
  END IF;
  before_state := public.staff_sleep_audit_state(m, p_cycle);

  IF p_guarded AND p_action = 'log_wake' THEN
    result := public.complete_active_check_in(m.discord_id, p_expected_in_bed_at,
      p_entry || jsonb_build_object('member_id', m.id, 'cycle_date', p_cycle::text));
  ELSIF p_action IN ('cancel_checkin', 'cancel_pending_and_checkin') THEN
    m := public.cancel_sleep_check_in(m.id, p_cycle, p_action = 'cancel_pending_and_checkin');
    result := jsonb_build_object('member', to_jsonb(m));
  ELSIF p_action IN ('check_in', 'wake_up', 'log_wake') THEN
    SELECT * INTO saved FROM public.sleep_logs WHERE member_id = m.id AND cycle_date = p_cycle::text;
    IF p_action = 'log_wake' THEN
      -- The route uses sleep history first and falls back to the check-in receipt.
      SELECT COALESCE(saved.in_bed_at, (
        SELECT dispatched_at FROM public.notification_logs
          WHERE member_id = m.id AND local_date = p_cycle AND notification_type = 'IN_BED_EARLY'
      )) INTO checked_in_at;
      IF saved.updated_at IS DISTINCT FROM p_expected_sleep_updated_at OR
        checked_in_at IS DISTINCT FROM p_expected_in_bed_at THEN
        RAISE SQLSTATE 'PT409' USING MESSAGE = 'The sleep evidence changed. Refresh and try again.';
      END IF;
    END IF;
    entry := jsonb_populate_record(saved, p_entry);
    INSERT INTO public.sleep_logs (
      member_id, cycle_date, timezone, target_bedtime, target_wake_time, in_bed_at, in_bed_local_time,
      woke_up_at, woke_up_local_time, wake_source, duration_minutes, status
    ) VALUES (
      m.id, p_cycle::text, CASE WHEN m.pending_effective_at <= p_now THEN COALESCE(m.pending_timezone, m.timezone)
        ELSE m.timezone END, entry.target_bedtime, entry.target_wake_time, entry.in_bed_at, entry.in_bed_local_time,
      entry.woke_up_at, entry.woke_up_local_time, entry.wake_source, entry.duration_minutes, COALESCE(entry.status, 'on_time')
    ) ON CONFLICT (member_id, cycle_date) DO UPDATE SET
      timezone = EXCLUDED.timezone, target_bedtime = EXCLUDED.target_bedtime,
      target_wake_time = EXCLUDED.target_wake_time, in_bed_at = EXCLUDED.in_bed_at, in_bed_local_time = EXCLUDED.in_bed_local_time,
      woke_up_at = EXCLUDED.woke_up_at, woke_up_local_time = EXCLUDED.woke_up_local_time, wake_source = EXCLUDED.wake_source,
      duration_minutes = EXCLUDED.duration_minutes, status = EXCLUDED.status, updated_at = statement_timestamp()
    RETURNING * INTO saved;

    receipt := CASE WHEN p_action = 'check_in' THEN 'IN_BED_EARLY' ELSE 'WOKE_UP' END;
    IF p_action <> 'log_wake' THEN
      DELETE FROM public.notification_logs WHERE member_id = m.id AND local_date = p_cycle
        AND notification_type IN ('IN_BED_EARLY', 'WOKE_UP') AND notification_type <> receipt;
    END IF;
    INSERT INTO public.notification_logs (member_id, notification_type, local_date, dispatched_at)
      VALUES (m.id, receipt, p_cycle, p_now)
      ON CONFLICT (member_id, notification_type, local_date) DO UPDATE SET dispatched_at = EXCLUDED.dispatched_at;

    UPDATE public.members SET
      last_notified_stage = CASE WHEN p_action = 'check_in' THEN receipt
        WHEN last_notified_stage = 'IN_BED_EARLY' AND last_notified_cycle_date = p_cycle::text THEN NULL
        ELSE last_notified_stage END,
      last_notified_cycle_date = CASE WHEN p_action = 'check_in' THEN p_cycle::text ELSE last_notified_cycle_date END,
      last_woke_up_at = CASE WHEN p_action = 'check_in' THEN NULL
        WHEN last_woke_up_at IS NULL OR entry.woke_up_at >= last_woke_up_at THEN entry.woke_up_at ELSE last_woke_up_at END,
      last_wake_cycle_date = CASE WHEN p_action = 'check_in' THEN NULL
        WHEN last_woke_up_at IS NULL OR entry.woke_up_at >= last_woke_up_at THEN p_cycle::text ELSE last_wake_cycle_date END,
      updated_at = statement_timestamp()
      WHERE id = m.id RETURNING * INTO m;
    result := jsonb_build_object('member', to_jsonb(m), 'sleep_log', to_jsonb(saved));
  ELSE
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Unknown sleep correction.';
  END IF;

  SELECT * INTO STRICT m FROM public.members WHERE id = p_target_id;
  INSERT INTO public.moderation_actions(actor_id, target_id, action, actor_discord_id, reason, details)
    VALUES (p_actor_id, p_target_id, p_action, p_actor_discord_id, audit_reason,
      jsonb_build_object('cycle_date', p_cycle, 'before', before_state,
        'after', public.staff_sleep_audit_state(m, p_cycle)));
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_cancel_pending_check_in(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_cycle date, p_now timestamptz,
  p_expected_updated_at timestamptz, p_expected_pending jsonb, p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, true);
BEGIN
  IF NOT public.pending_schedule_matches(m, p_expected_pending) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'The pending schedule changed. Refresh and review it again.';
  END IF;
  RETURN public.moderate_sleep(p_actor_id, p_actor_discord_id, p_target_id,
    CASE WHEN m.pending_effective_at > clock_timestamp() THEN 'cancel_pending_and_checkin' ELSE 'cancel_checkin' END, p_cycle,
    p_now, p_expected_updated_at, jsonb_build_object('staff_reason', p_reason));
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_roster_member(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_action text,
  p_updates jsonb DEFAULT '{}', p_expected_updated_at timestamptz DEFAULT NULL,
  p_expected_pending jsonb DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  edited public.members;
  before_state jsonb;
  after_state jsonb;
  audit_reason text;
BEGIN
  m := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id,
    p_action IN ('toggle_active', 'delete_member'),
    p_action IN ('approve_cooldown', 'cancel_cooldown', 'edit_member', 'edit_schedule'));
  before_state := public.staff_roster_audit_state(m, p_action);
  IF p_action = 'delete_member' THEN
    IF p_updates ? 'staff_reason' THEN
      audit_reason := public.require_staff_correction_reason(p_updates->>'staff_reason');
    END IF;
    DELETE FROM public.members WHERE id = m.id;
  ELSIF p_action = 'toggle_active' THEN
    UPDATE public.members SET is_active = (p_updates->>'is_active')::boolean,
      updated_at = statement_timestamp() WHERE id = m.id RETURNING * INTO m;
  ELSIF p_action IN ('approve_cooldown', 'cancel_cooldown') THEN
    IF NOT m.is_active THEN RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is inactive.'; END IF;
    IF m.pending_effective_at IS NULL THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'There is no pending schedule to review.';
    END IF;
    PERFORM public.assert_reviewed_schedule(m, p_expected_pending);
    m := public.apply_reviewed_schedule(m, p_action = 'approve_cooldown');
  ELSIF p_action IN ('edit_member', 'edit_schedule') THEN
    IF m.updated_at IS DISTINCT FROM p_expected_updated_at THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The profile changed. Refresh the roster and try again.';
    END IF;
    edited := jsonb_populate_record(m, CASE WHEN p_action = 'edit_schedule' THEN p_updates
      ELSE p_updates - ARRAY['bedtime_local', 'wake_time_local', 'timezone', 'weekend_bedtime_local',
        'weekend_wake_time_local', 'weekly_schedule', 'pending_bedtime_local', 'pending_wake_time_local',
        'pending_timezone', 'pending_weekend_bedtime_local', 'pending_weekend_wake_time_local',
        'pending_weekly_schedule', 'pending_effective_at'] END);
    UPDATE public.members SET discord_username = edited.discord_username, discord_handle = edited.discord_handle,
      journal_url = edited.journal_url, bedtime_local = edited.bedtime_local, wake_time_local = edited.wake_time_local,
      timezone = edited.timezone, weekend_bedtime_local = edited.weekend_bedtime_local,
      weekend_wake_time_local = edited.weekend_wake_time_local, weekly_schedule = edited.weekly_schedule,
      pending_bedtime_local = edited.pending_bedtime_local, pending_wake_time_local = edited.pending_wake_time_local,
      pending_timezone = edited.pending_timezone, pending_weekend_bedtime_local = edited.pending_weekend_bedtime_local,
      pending_weekend_wake_time_local = edited.pending_weekend_wake_time_local, pending_weekly_schedule = edited.pending_weekly_schedule,
      pending_effective_at = edited.pending_effective_at, updated_at = statement_timestamp()
      WHERE id = m.id RETURNING * INTO m;
  ELSE
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Unknown roster action.';
  END IF;

  IF p_action <> 'delete_member' THEN
    after_state := public.staff_roster_audit_state(m, p_action);
  END IF;
  INSERT INTO public.moderation_actions (actor_id, target_id, action, actor_discord_id, reason, details)
    VALUES (p_actor_id, m.id, p_action, p_actor_discord_id, audit_reason,
      jsonb_build_object('before', before_state, 'after', after_state));
  RETURN to_jsonb(m);
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_member_with_session(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer, p_target_id uuid, p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, true, false);
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  RETURN public.moderate_roster_member(p_actor_id, p_actor_discord_id, p_target_id, 'delete_member', jsonb_build_object('staff_reason', p_reason));
END;
$$;

CREATE OR REPLACE FUNCTION public.purge_moderation_demo_members(
  p_actor_id uuid, p_actor_discord_id text, p_profiles jsonb, p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  purged jsonb;
  audit_reason text;
BEGIN
  PERFORM public.lock_moderation_actor(p_actor_id, p_actor_discord_id, true);
  audit_reason := public.require_staff_correction_reason(p_reason);
  WITH removed AS (
    DELETE FROM public.members AS m
    USING jsonb_to_recordset(p_profiles) AS demo(id uuid, discord_username text, discord_handle text, journal_url text)
    WHERE m.id = demo.id AND m.role <> 'owner' AND m.discord_id IS NULL
      AND (m.discord_username, m.discord_handle, m.journal_url)
        IS NOT DISTINCT FROM (demo.discord_username, demo.discord_handle, demo.journal_url)
    RETURNING m.id, m.discord_username, m.role, m.is_active
  ), audited AS (
    INSERT INTO public.moderation_actions(actor_id, target_id, action, actor_discord_id, reason, details)
      SELECT p_actor_id, id, 'purge_seed_member', p_actor_discord_id, audit_reason,
        jsonb_build_object('before', jsonb_build_object('role', role, 'is_active', is_active), 'after', NULL)
      FROM removed
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'discord_username', discord_username)), '[]'::jsonb) INTO purged FROM removed;
  RETURN purged;
END;
$$;

CREATE OR REPLACE FUNCTION public.purge_moderation_demo_members(
  p_actor_id uuid, p_actor_discord_id text, p_profiles jsonb
) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.purge_moderation_demo_members(p_actor_id, p_actor_discord_id, p_profiles, 'Remove verified demo profiles');
$$;

CREATE OR REPLACE FUNCTION public.moderate_strike_counts(
  p_actor_id uuid, p_actor_discord_id text, p_member_id uuid, p_strikes integer, p_passes integer, p_relative boolean,
  p_reason text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  audit_reason text := public.require_staff_correction_reason(p_reason);
  projection jsonb;
BEGIN
  projection := public.moderate_strike_counts(p_actor_id, p_actor_discord_id, p_member_id, p_strikes,
    p_passes, p_relative);
  INSERT INTO public.moderation_actions(actor_id, target_id, action, actor_discord_id, reason, details)
    VALUES (p_actor_id, p_member_id, 'adjust_passes', p_actor_discord_id, audit_reason,
      jsonb_build_object('month', projection->>'month', 'metastrikes_used', projection->'metastrikesUsed'));
  RETURN projection;
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_nightly_strike(
  p_actor_id uuid, p_actor_discord_id text, p_member_id uuid, p_cycle text, p_month text,
  p_previous_type text, p_type text, p_reason text, p_now timestamptz, p_month_start timestamptz,
  p_strike_cutoff timestamptz, p_replacement_until timestamptz, p_schedule_revision integer
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target public.members;
  audit_reason text := p_reason;
  outcome jsonb;
BEGIN
  IF p_type IS NULL OR p_type NOT IN ('clear', 'metastrike') THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Unsupported staff strike action.';
  END IF;
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  target := public.lock_moderation_target(p_actor_id, p_actor_discord_id, p_member_id, p_type = 'clear');
  IF p_type = 'clear' AND p_previous_type IS DISTINCT FROM 'metastrike' THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Use Review strikes to remove a dated strike.';
  END IF;
  IF p_type = 'metastrike' AND NOT target.is_active THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is inactive.';
  END IF;
  IF p_type = 'clear' THEN
    audit_reason := public.require_staff_correction_reason(audit_reason);
  END IF;
  outcome := public.apply_nightly_strike(p_member_id, p_cycle, p_month, p_previous_type, p_type,
    audit_reason, p_now, p_month_start, p_strike_cutoff, p_replacement_until, p_actor_id::text, p_schedule_revision);
  IF p_type = 'clear' AND outcome ? 'metastrikesUsed' THEN
    INSERT INTO public.moderation_actions(actor_id, target_id, action, actor_discord_id, reason, details)
      VALUES (p_actor_id, target.id, 'clear_metastrike', p_actor_discord_id, audit_reason,
        jsonb_build_object('cycle_date', p_cycle, 'month', outcome->>'month',
          'metastrikes_used', outcome->'metastrikesUsed'));
  END IF;
  RETURN outcome;
END;
$$;

REVOKE ALL ON FUNCTION public.require_staff_correction_reason(text), public.staff_sleep_audit_state(public.members,date),
  public.moderate_cancel_pending_check_in(uuid,text,uuid,date,timestamptz,timestamptz,jsonb,text),
  public.delete_member_with_session(uuid,text,text,integer,uuid,text),
  public.purge_moderation_demo_members(uuid,text,jsonb,text),
  public.moderate_strike_counts(uuid,text,uuid,integer,integer,boolean,text)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION
  public.moderate_cancel_pending_check_in(uuid,text,uuid,date,timestamptz,timestamptz,jsonb,text),
  public.delete_member_with_session(uuid,text,text,integer,uuid,text),
  public.purge_moderation_demo_members(uuid,text,jsonb,text),
  public.moderate_strike_counts(uuid,text,uuid,integer,integer,boolean,text) TO service_role;

COMMIT;
