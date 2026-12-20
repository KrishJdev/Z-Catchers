-- Serialize staff actions and give due schedule promotion one transactional writer.
BEGIN;

CREATE OR REPLACE FUNCTION public.lock_staff_target(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid
) RETURNS public.members LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  profile public.members;
  actor public.members;
  target public.members;
BEGIN
  -- The protected Owner sorts first in existing role assignment and recovery.
  -- Member and Moderator IDs keep a stable order through role changes.
  FOR profile IN SELECT * FROM public.members WHERE id IN (p_actor_id, p_target_id)
    ORDER BY (role = 'owner') DESC, id FOR NO KEY UPDATE
  LOOP
    IF profile.id = p_actor_id THEN actor := profile; END IF;
    IF profile.id = p_target_id THEN target := profile; END IF;
  END LOOP;
  IF actor.id IS NULL OR NOT actor.is_active OR actor.discord_id IS NULL
    OR actor.discord_id IS DISTINCT FROM p_actor_discord_id OR actor.role NOT IN ('owner', 'moderator') THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Your staff access has changed.';
  END IF;
  IF target.id IS NULL THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Member not found.'; END IF;
  RETURN target;
END;
$$;

CREATE OR REPLACE FUNCTION public.lock_staff_roster_target(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_owner_only boolean, p_allow_owner_self boolean
) RETURNS public.members LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  target public.members := public.lock_staff_target(p_actor_id, p_actor_discord_id, p_target_id);
  actor_role text;
BEGIN
  SELECT role INTO STRICT actor_role FROM public.members WHERE id = p_actor_id;
  IF p_owner_only AND actor_role <> 'owner' THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Owner access is required.';
  END IF;
  IF target.id = p_actor_id THEN
    IF actor_role = 'owner' AND p_allow_owner_self THEN RETURN target; END IF;
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Use self-service for your own profile.';
  END IF;
  IF target.role = 'owner' OR (actor_role = 'moderator' AND target.role <> 'member') THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'You cannot manage this profile.';
  END IF;
  RETURN target;
END;
$$;

CREATE OR REPLACE FUNCTION public.lock_moderation_target(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_owner_only boolean DEFAULT false
) RETURNS public.members LANGUAGE sql SET search_path = '' AS $$
  SELECT public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, p_owner_only, false);
$$;

CREATE OR REPLACE FUNCTION public.pending_schedule_matches(m public.members, expected jsonb)
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT COALESCE(jsonb_typeof(expected) = 'object'
    AND expected ?& ARRAY['pending_effective_at', 'pending_bedtime_local', 'pending_wake_time_local',
      'pending_timezone', 'pending_weekend_bedtime_local', 'pending_weekend_wake_time_local', 'pending_weekly_schedule']
    AND ROW(m.pending_effective_at, m.pending_bedtime_local, m.pending_wake_time_local, m.pending_timezone,
      m.pending_weekend_bedtime_local, m.pending_weekend_wake_time_local, m.pending_weekly_schedule)
      IS NOT DISTINCT FROM
    ROW(reviewed.pending_effective_at, reviewed.pending_bedtime_local, reviewed.pending_wake_time_local,
      reviewed.pending_timezone, reviewed.pending_weekend_bedtime_local, reviewed.pending_weekend_wake_time_local,
      reviewed.pending_weekly_schedule), false)
  FROM jsonb_populate_record(NULL::public.members, expected) AS reviewed;
$$;

CREATE OR REPLACE FUNCTION public.assert_reviewed_schedule(m public.members, expected jsonb)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NOT public.pending_schedule_matches(m, expected) OR m.pending_effective_at <= clock_timestamp() THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'The pending schedule changed. Refresh and review it again.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_reviewed_schedule(m public.members, apply_schedule boolean)
RETURNS public.members LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  next_schedule jsonb := m.weekly_schedule;
  base_bed text := COALESCE(m.pending_bedtime_local, m.bedtime_local);
  base_wake text := COALESCE(m.pending_wake_time_local, m.wake_time_local);
  legacy_partial boolean := m.pending_weekly_schedule IS NULL AND m.weekly_schedule IS NOT NULL;
BEGIN
  IF apply_schedule THEN
    SELECT COALESCE(m.pending_weekly_schedule, jsonb_object_agg(day, jsonb_build_object(
      'bedtime', CASE WHEN day IN ('fri', 'sat') THEN COALESCE(m.pending_weekend_bedtime_local,
        m.weekly_schedule->day->>'bedtime', base_bed)
        ELSE COALESCE(m.pending_bedtime_local, m.weekly_schedule->day->>'bedtime', base_bed) END,
      'wake_time', CASE WHEN day IN ('fri', 'sat') THEN COALESCE(m.pending_weekend_wake_time_local,
        m.weekly_schedule->day->>'wake_time', base_wake)
        ELSE COALESCE(m.pending_wake_time_local, m.weekly_schedule->day->>'wake_time', base_wake) END
    ))) INTO next_schedule FROM unnest(ARRAY['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) AS days(day);
  END IF;
  UPDATE public.members SET
    bedtime_local = CASE WHEN apply_schedule THEN base_bed ELSE m.bedtime_local END,
    wake_time_local = CASE WHEN apply_schedule THEN base_wake ELSE m.wake_time_local END,
    timezone = CASE WHEN apply_schedule THEN COALESCE(m.pending_timezone, m.timezone) ELSE m.timezone END,
    weekend_bedtime_local = CASE WHEN NOT apply_schedule OR (legacy_partial AND m.pending_weekend_bedtime_local IS NULL)
      THEN m.weekend_bedtime_local ELSE m.pending_weekend_bedtime_local END,
    weekend_wake_time_local = CASE WHEN NOT apply_schedule OR (legacy_partial AND m.pending_weekend_wake_time_local IS NULL)
      THEN m.weekend_wake_time_local ELSE m.pending_weekend_wake_time_local END,
    weekly_schedule = next_schedule, pending_effective_at = NULL, pending_bedtime_local = NULL, pending_wake_time_local = NULL,
    pending_timezone = NULL, pending_weekend_bedtime_local = NULL, pending_weekend_wake_time_local = NULL,
    pending_weekly_schedule = NULL, updated_at = clock_timestamp()
    WHERE id = m.id RETURNING * INTO m;
  RETURN m;
END;
$$;

CREATE OR REPLACE FUNCTION public.promote_due_schedule(
  p_member_id uuid, p_expected_revision integer, p_expected_pending jsonb, p_as_of timestamptz
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = p_member_id AND is_active FOR NO KEY UPDATE;
  IF NOT FOUND OR m.pending_effective_at IS NULL OR p_as_of IS NULL
    OR m.pending_effective_at > least(p_as_of, clock_timestamp())
    OR m.strike_schedule_revision IS DISTINCT FROM p_expected_revision
    OR NOT public.pending_schedule_matches(m, p_expected_pending) THEN RETURN NULL; END IF;
  RETURN to_jsonb(public.apply_reviewed_schedule(m, true));
END;
$$;

CREATE OR REPLACE FUNCTION public.queue_own_schedule(
  p_member_id uuid, p_discord_id text, p_expected_updated_at timestamptz, p_updates jsonb,
  p_expected_revision integer, p_expected_pending jsonb, p_reviewed_due boolean
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  queued public.members;
  now_at timestamptz;
  was_due boolean;
BEGIN
  SELECT * INTO m FROM public.members
    WHERE id = p_member_id AND discord_id = p_discord_id AND is_active FOR NO KEY UPDATE;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.'; END IF;
  now_at := clock_timestamp();
  was_due := COALESCE(m.pending_effective_at <= now_at, false);
  IF m.updated_at IS DISTINCT FROM p_expected_updated_at
    OR m.strike_schedule_revision IS DISTINCT FROM p_expected_revision
    OR NOT public.pending_schedule_matches(m, p_expected_pending)
    OR was_due IS DISTINCT FROM p_reviewed_due THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Your schedule changed. Refresh and try again.';
  END IF;
  -- The API compared the new submission with the effective schedule at this revision.
  -- Save that version before queueing the next one, under the same profile lock.
  IF was_due THEN m := public.apply_reviewed_schedule(m, true); END IF;
  queued := jsonb_populate_record(m, p_updates);
  UPDATE public.members SET discord_username = queued.discord_username, discord_handle = queued.discord_handle,
    journal_url = queued.journal_url, pending_bedtime_local = queued.pending_bedtime_local,
    pending_wake_time_local = queued.pending_wake_time_local, pending_timezone = queued.pending_timezone,
    pending_weekend_bedtime_local = queued.pending_weekend_bedtime_local,
    pending_weekend_wake_time_local = queued.pending_weekend_wake_time_local,
    pending_weekly_schedule = queued.pending_weekly_schedule, pending_effective_at = now_at + interval '48 hours',
    updated_at = clock_timestamp() WHERE id = m.id RETURNING * INTO m;
  RETURN to_jsonb(m);
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_own_pending_schedule(
  p_member_id uuid, p_discord_id text, p_expected_pending jsonb, p_cycle date, p_expected_updated_at timestamptz
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
BEGIN
  SELECT * INTO m FROM public.members
    WHERE id = p_member_id AND discord_id = p_discord_id AND is_active FOR NO KEY UPDATE;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is no longer available.'; END IF;
  IF p_cycle IS NOT NULL THEN
    IF NOT public.pending_schedule_matches(m, p_expected_pending) THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The pending schedule changed. Refresh and review it again.';
    END IF;
    IF m.updated_at IS DISTINCT FROM p_expected_updated_at THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The sleep record changed. Refresh and review it again.';
    END IF;
    RETURN to_jsonb(public.cancel_sleep_check_in(m.id, p_cycle, COALESCE(m.pending_effective_at > clock_timestamp(), false)));
  END IF;
  PERFORM public.assert_reviewed_schedule(m, p_expected_pending);
  RETURN to_jsonb(public.apply_reviewed_schedule(m, false));
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_cancel_pending_check_in(
  p_actor_id uuid, p_actor_discord_id text, p_target_id uuid, p_cycle date, p_now timestamptz,
  p_expected_updated_at timestamptz, p_expected_pending jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, true);
BEGIN
  IF NOT public.pending_schedule_matches(m, p_expected_pending) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'The pending schedule changed. Refresh and review it again.';
  END IF;
  RETURN public.moderate_sleep(p_actor_id, p_actor_discord_id, p_target_id,
    CASE WHEN m.pending_effective_at > clock_timestamp() THEN 'cancel_pending_and_checkin' ELSE 'cancel_checkin' END, p_cycle,
    p_now, p_expected_updated_at);
END;
$$;

CREATE OR REPLACE FUNCTION public.read_member_strike_projection(p_member_id uuid, p_now timestamptz)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members;
  projection_month date;
  month_label text;
BEGIN
  SELECT * INTO STRICT m FROM public.members WHERE id = p_member_id;
  projection_month := public.punishment_progress_month(m, p_now);
  month_label := to_char(projection_month, 'YYYY-MM');
  IF EXISTS (SELECT FROM public.punishment_rollout WHERE singleton AND activated_at IS NOT NULL) THEN
    RETURN jsonb_build_object('strikesUsed', (SELECT count(*) FROM public.verified_monthly_strikes(m, projection_month)),
      'metastrikesUsed', COALESCE((SELECT used FROM public.strike_pass_months
        WHERE member_id = m.id AND strike_pass_months.month_start = projection_month),
        public.legacy_strike_passes(m, projection_month)),
      'month', month_label, 'reset', m.strike_cycle_month IS DISTINCT FROM month_label);
  END IF;
  IF m.strike_cycle_month < month_label THEN
    RETURN jsonb_build_object('strikesUsed', 0, 'metastrikesUsed', 0, 'month', month_label, 'reset', true);
  END IF;
  RETURN jsonb_build_object('strikesUsed', greatest(m.strikes_used, m.strikes_count),
    'metastrikesUsed', greatest(m.metastrikes_used, m.metastrikes_count),
    'month', COALESCE(m.strike_cycle_month, month_label), 'reset', false);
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
BEGIN
  m := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id,
    p_action IN ('toggle_active', 'delete_member'),
    p_action IN ('approve_cooldown', 'cancel_cooldown', 'edit_member', 'edit_schedule'));
  IF p_action = 'delete_member' THEN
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

  INSERT INTO public.moderation_actions(actor_id, target_id, action) VALUES (p_actor_id, p_target_id, p_action);
  RETURN to_jsonb(m);
END;
$$;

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
BEGIN
  m := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, true);
  IF NOT m.is_active THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'This profile is inactive.';
  END IF;
  IF m.updated_at IS DISTINCT FROM p_expected_updated_at THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'This profile changed. Refresh and try again.';
  END IF;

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

  INSERT INTO public.moderation_actions(actor_id, target_id, action) VALUES (p_actor_id, p_target_id, p_action);
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.lock_staff_target(uuid,text,uuid),
  public.lock_staff_roster_target(uuid,text,uuid,boolean,boolean),
  public.pending_schedule_matches(public.members,jsonb),
  public.assert_reviewed_schedule(public.members,jsonb), public.apply_reviewed_schedule(public.members,boolean)
  FROM PUBLIC, anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.promote_due_schedule(uuid,integer,jsonb,timestamptz),
  public.queue_own_schedule(uuid,text,timestamptz,jsonb,integer,jsonb,boolean),
  public.cancel_own_pending_schedule(uuid,text,jsonb,date,timestamptz),
  public.moderate_cancel_pending_check_in(uuid,text,uuid,date,timestamptz,timestamptz,jsonb),
  public.read_member_strike_projection(uuid,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.promote_due_schedule(uuid,integer,jsonb,timestamptz),
  public.queue_own_schedule(uuid,text,timestamptz,jsonb,integer,jsonb,boolean),
  public.cancel_own_pending_schedule(uuid,text,jsonb,date,timestamptz),
  public.moderate_cancel_pending_check_in(uuid,text,uuid,date,timestamptz,timestamptz,jsonb),
  public.read_member_strike_projection(uuid,timestamptz) TO service_role;

COMMIT;
