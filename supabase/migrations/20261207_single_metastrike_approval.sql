-- Record the moderator decision independently of the dispatcher's nightly outcome.
BEGIN;

ALTER TABLE public.metastrike_requests DROP CONSTRAINT IF EXISTS metastrike_requests_status_check;
ALTER TABLE public.metastrike_requests ADD CONSTRAINT metastrike_requests_status_check
  CHECK (status IN ('pending', 'checking', 'approved', 'declined', 'withdrawn', 'closed'));
ALTER TABLE public.metastrike_requests ADD COLUMN IF NOT EXISTS settled_at timestamptz;

DROP INDEX IF EXISTS public.idx_metastrike_pending_cycle;
CREATE UNIQUE INDEX idx_metastrike_pending_cycle ON public.metastrike_requests(member_id, cycle_date)
  WHERE status IN ('pending', 'checking');

CREATE OR REPLACE FUNCTION public.metastrike_quota(m public.members, p_month date)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT jsonb_build_object('month', to_char(p_month, 'YYYY-MM'), 'used', balance.used,
    'reserved', pending.total, 'remaining', greatest(0, 3 - balance.used - pending.total))
  FROM (SELECT COALESCE((SELECT used FROM public.strike_pass_months
      WHERE member_id = m.id AND month_start = p_month), public.legacy_strike_passes(m, p_month)) AS used) balance
  CROSS JOIN (SELECT count(*) AS total FROM public.metastrike_requests
    WHERE member_id = m.id AND charge_month = p_month AND status IN ('pending', 'checking')) pending;
$$;

CREATE OR REPLACE FUNCTION public.metastrike_member_item(item public.metastrike_requests)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT jsonb_build_object('excused_strike', item.reviewed_source_id IS NOT NULL) || to_jsonb(item) - ARRAY['member_id', 'reviewer_id', 'reviewed_source_id', 'submitted_source_id', 'pass_source_id'];
$$;

CREATE OR REPLACE FUNCTION public.staff_metastrike_item(item public.metastrike_requests, m public.members)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT to_jsonb(item) || jsonb_build_object('excused_strike', item.reviewed_source_id IS NOT NULL, 'member_name', m.discord_username, 'member_active', m.is_active,
    'nightly_type', n.record_type, 'strike_source_id', CASE WHEN n.record_type = 'strike' THEN n.id END,
    'no_strike_confirmed', public.metastrike_no_strike(m, item.cycle_date),
    'quota', public.metastrike_quota(m, item.charge_month))
  FROM (SELECT 1) seed LEFT JOIN public.nightly_strike_logs n
    ON n.target_member_id = m.id AND n.sleep_cycle_date = item.cycle_date::text;
$$;

CREATE OR REPLACE FUNCTION public.metastrike_task_held(
  task public.punishments, m public.members, now_at timestamptz, include_submission_window boolean
) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH local_day AS (
    SELECT (now_at AT TIME ZONE public.strike_member_zone(CASE WHEN m.pending_effective_at <= now_at
      THEN COALESCE(NULLIF(m.pending_timezone, ''), m.timezone) ELSE m.timezone END))::date AS value
  ), sources AS (
    SELECT s.*, EXISTS (SELECT FROM public.metastrike_requests r
      WHERE r.member_id = m.id AND r.cycle_date = s.cycle_date AND r.status IN ('pending', 'checking')
        AND (r.submitted_source_id IS NULL OR r.submitted_source_id = s.source_id)) AS has_request
    FROM public.verified_monthly_strikes(m, task.earned_month) s
  )
  SELECT count(*) >= task.threshold_number * 3
    AND count(*) - count(*) FILTER (WHERE source_type = 'nightly' AND has_request)
      - least((public.metastrike_quota(m, task.earned_month)->>'remaining')::integer,
        count(*) FILTER (WHERE source_type = 'nightly' AND NOT has_request
          AND include_submission_window AND m.is_active AND m.role <> 'owner'
          -- The Luxon anchor can still be yesterday around midnight or while a check-in is open.
          AND cycle_date >= (SELECT value - 4 FROM local_day))) < task.threshold_number * 3
  FROM sources;
$$;

CREATE OR REPLACE FUNCTION public.require_reviewed_metastrike()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  reviewed boolean;
BEGIN
  IF NEW.record_type = 'metastrike' AND (TG_OP = 'INSERT' OR OLD.record_type <> 'metastrike') THEN
    SELECT reviewed_metastrikes_required INTO STRICT reviewed FROM public.punishment_rollout WHERE singleton FOR SHARE;
    IF reviewed AND NOT EXISTS (
      SELECT FROM public.metastrike_requests r WHERE r.pass_source_id = NEW.id AND r.member_id = NEW.target_member_id
        AND r.cycle_date::text = NEW.sleep_cycle_date AND r.status = 'approved' AND COALESCE(r.settled_at, r.decided_at) = NEW.updated_at
        AND r.charge_month = NEW.pass_charged_month AND r.cycle_date = NEW.pass_used_on
    ) THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'Metastrikes now require a reviewed request.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.member_metastrikes(
  p_member_id uuid, p_discord_id text, p_action text, p_id uuid DEFAULT NULL,
  p_cycle date DEFAULT NULL, p_reason text DEFAULT NULL, p_context jsonb DEFAULT NULL, p_month date DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  rollout public.punishment_rollout;
  m public.members;
  item public.metastrike_requests;
  nightly public.nightly_strike_logs;
  anchor date := (p_context->>'anchor')::date;
  now_at timestamptz;
  window_items jsonb;
  request_items jsonb;
  selected_month date;
  cutoff timestamptz;
  is_open boolean;
BEGIN
  SELECT * INTO STRICT rollout FROM public.punishment_rollout WHERE singleton FOR SHARE;
  IF p_action = 'list' THEN
    SELECT * INTO m FROM public.members WHERE id = p_member_id AND discord_id = p_discord_id AND is_active FOR SHARE;
  ELSE
    SELECT * INTO m FROM public.members WHERE id = p_member_id AND discord_id = p_discord_id AND is_active FOR NO KEY UPDATE;
  END IF;
  IF m.id IS NULL THEN RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in with the Discord account linked to this profile.'; END IF;
  now_at := clock_timestamp();
  is_open := rollout.metastrike_requests_open AND rollout.screens_visible;

  IF p_action = 'withdraw' THEN
    SELECT * INTO item FROM public.metastrike_requests WHERE member_id = m.id AND id = p_id;
    IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.'; END IF;
    IF item.status = 'pending' THEN
      UPDATE public.metastrike_requests SET status = 'withdrawn', decided_at = now_at
        WHERE member_id = m.id AND id = p_id RETURNING * INTO item;
    ELSIF item.status <> 'withdrawn' THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'This request has already been decided.';
    END IF;
    RETURN jsonb_build_object('success', true, 'item', public.metastrike_member_item(item), 'quota', public.metastrike_quota(m, item.charge_month));
  END IF;

  IF p_action = 'submit' THEN
    p_reason := public.metastrike_reason(p_reason);
    IF p_cycle IS NULL OR p_id IS NULL OR p_reason IS NULL OR length(p_reason) > 500 THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose a sleep-cycle date and enter a reason of 1–500 characters.';
    END IF;
    SELECT * INTO item FROM public.metastrike_requests WHERE member_id = m.id AND id = p_id;
    IF FOUND THEN
      IF (item.cycle_date, item.reason) IS DISTINCT FROM (p_cycle, p_reason) THEN
        RAISE SQLSTATE 'PT409' USING MESSAGE = 'This request ID was already used with different details.';
      END IF;
      RETURN jsonb_build_object('success', true, 'item', public.metastrike_member_item(item), 'quota', public.metastrike_quota(m, item.charge_month));
    END IF;
    IF NOT is_open THEN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Metastrike requests are closed for now.'; END IF;
    PERFORM public.metastrike_check_cycle_snapshot(m, p_context, now_at);
    cutoff := (p_context->>'cutoff')::timestamptz;
    IF anchor IS NULL OR p_cycle NOT BETWEEN anchor - 3 AND anchor + 3 OR cutoff IS NULL THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose the current sleep cycle or a date up to three cycles away.';
    END IF;
    SELECT * INTO nightly FROM public.nightly_strike_logs WHERE target_member_id = m.id AND sleep_cycle_date = p_cycle::text;
    IF nightly.record_type = 'metastrike' OR EXISTS (SELECT FROM public.metastrike_requests
      WHERE member_id = m.id AND cycle_date = p_cycle AND status IN ('pending', 'checking')) THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'This sleep cycle already has a pass or a pending request.';
    END IF;
    IF nightly.record_type IS DISTINCT FROM 'strike' THEN
      IF p_cycle < anchor THEN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Past cycles require a recorded nightly strike.'; END IF;
      IF public.metastrike_no_strike(m, p_cycle) OR cutoff < rollout.activated_at
        OR m.created_at > cutoff - interval '10 minutes' THEN
        RAISE SQLSTATE 'PT409' USING MESSAGE = 'This sleep cycle has no strike to excuse.';
      END IF;
    END IF;
    selected_month := date_trunc('month', p_cycle::timestamp)::date;
    IF (public.metastrike_quota(m, selected_month)->>'remaining')::integer < 1 THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'All three Metastrike slots are used or reserved for that month.';
    END IF;
    INSERT INTO public.metastrike_requests(member_id, id, cycle_date, timezone, cutoff_at, reason, submitted_at, submitted_source_id)
    VALUES (m.id, p_id, p_cycle, p_context->>'timezone', cutoff, p_reason, now_at,
      CASE WHEN nightly.record_type = 'strike' THEN nightly.id END)
    ON CONFLICT (id) DO NOTHING RETURNING * INTO item;
    IF NOT FOUND THEN RAISE SQLSTATE 'PT409' USING MESSAGE = 'This request ID is unavailable.'; END IF;
    RETURN jsonb_build_object('success', true, 'item', public.metastrike_member_item(item), 'quota', public.metastrike_quota(m, selected_month));
  END IF;

  IF p_action IS DISTINCT FROM 'list' OR p_month IS NULL OR extract(day FROM p_month) <> 1 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose a valid Metastrike action and month.';
  END IF;
  PERFORM public.metastrike_check_cycle_snapshot(m, p_context, now_at);
  SELECT COALESCE(jsonb_agg(public.metastrike_member_item(r) ORDER BY r.submitted_at DESC, r.id), '[]')
    INTO request_items FROM public.metastrike_requests r WHERE r.member_id = m.id AND r.charge_month = p_month;
  SELECT jsonb_agg(jsonb_build_object('cycle_date', day.cycle, 'quota', quota.value,
    'unavailable_reason', CASE
      WHEN NOT is_open THEN 'submissions_closed'
      WHEN n.record_type = 'metastrike' THEN 'pass_exists'
      WHEN r.status = 'checking' THEN 'checking'
      WHEN r.id IS NOT NULL THEN 'pending_request'
      WHEN day.cycle < anchor AND n.record_type IS DISTINCT FROM 'strike' THEN 'nightly_strike_required'
      WHEN n.record_type IS DISTINCT FROM 'strike' AND (public.metastrike_no_strike(m, day.cycle)
        OR (p_context->'cutoffs'->>day.cycle::text)::timestamptz < rollout.activated_at
        OR m.created_at > (p_context->'cutoffs'->>day.cycle::text)::timestamptz - interval '10 minutes') THEN 'no_strike'
      WHEN (quota.value->>'remaining')::integer < 1 THEN 'quota_full' END) ORDER BY day.cycle)
    INTO window_items FROM generate_series(-3, 3) days(delta)
    CROSS JOIN LATERAL (SELECT anchor + days.delta AS cycle) day
    CROSS JOIN LATERAL (SELECT public.metastrike_quota(m, date_trunc('month', day.cycle::timestamp)::date) AS value) quota
    LEFT JOIN public.nightly_strike_logs n ON n.target_member_id = m.id AND n.sleep_cycle_date = day.cycle::text
    LEFT JOIN public.metastrike_requests r ON r.member_id = m.id AND r.cycle_date = day.cycle AND r.status IN ('pending', 'checking');
  RETURN jsonb_build_object('items', request_items, 'choices', window_items, 'submissions_open', is_open,
    'timezone', p_context->>'timezone', 'current_cycle', anchor, 'quota', public.metastrike_quota(m, p_month));
END;
$$;

-- The caller holds the member lock and has exchanged the reservation for an approved request.
CREATE OR REPLACE FUNCTION public.record_reviewed_pass(m public.members, item public.metastrike_requests, now_at timestamptz)
RETURNS jsonb LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  UPDATE public.strike_pass_months SET used = used + 1 WHERE member_id = m.id AND month_start = item.charge_month;
  -- The shared roster still reads nightly reasons. Keep the private request reason in the request record.
  INSERT INTO public.nightly_strike_logs(id, target_member_id, sleep_cycle_date, record_type, reason,
    created_at, updated_at, pass_used_on, pass_charged_month)
  VALUES (item.pass_source_id, m.id, item.cycle_date::text, 'metastrike', 'Approved Metastrike',
    now_at, now_at, item.cycle_date, item.charge_month)
  ON CONFLICT (target_member_id, sleep_cycle_date) DO UPDATE SET record_type = 'metastrike',
    reason = excluded.reason, updated_at = excluded.updated_at, voter_ids = '[]'::jsonb,
    replacement_until = NULL, pass_used_on = excluded.pass_used_on, pass_charged_month = excluded.pass_charged_month;
  PERFORM public.reconcile_punishments(m, item.charge_month, now_at, item.reviewer_id::text);
  RETURN public.project_member_strikes(m, public.punishment_progress_month(m, now_at));
END;
$$;

CREATE OR REPLACE FUNCTION public.decide_metastrike(
  p_actor_id uuid, p_actor_discord_id text, p_id uuid, p_action text,
  p_source_id uuid DEFAULT NULL, p_reason text DEFAULT NULL, p_context jsonb DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_role text;
  m public.members;
  item public.metastrike_requests;
  nightly public.nightly_strike_logs;
  live_source uuid;
  pass_id uuid;
  now_at timestamptz;
  next_status text := 'approved';
  explanation text;
  quota jsonb;
  projection jsonb;
BEGIN
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  SELECT * INTO item FROM public.metastrike_requests WHERE id = p_id;
  -- Lock the protected Owner row first, matching Owner actions on Moderator profiles.
  SELECT * INTO m FROM public.members
    WHERE id = item.member_id AND id <> p_actor_id AND role = 'owner' FOR NO KEY UPDATE;
  actor_role := public.lock_moderation_actor(p_actor_id, p_actor_discord_id, false);
  IF item.id IS NULL THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.'; END IF;
  IF item.member_id = p_actor_id THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Use self-service for your own profile.';
  END IF;
  IF m.id IS NULL THEN
    SELECT * INTO m FROM public.members WHERE id = item.member_id FOR NO KEY UPDATE;
    IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Member not found.'; END IF;
  END IF;
  IF NOT public.can_review_metastrike(actor_role, m.role) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'You cannot manage this profile.';
  END IF;
  SELECT * INTO STRICT item FROM public.metastrike_requests WHERE id = p_id;
  now_at := clock_timestamp();
  p_reason := public.metastrike_reason(p_reason);
  IF p_action IS NULL OR p_action NOT IN ('approve', 'decline')
    OR (p_action = 'decline' AND (p_reason IS NULL OR length(p_reason) > 500))
    OR (p_action = 'approve' AND p_reason IS NOT NULL) THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Declines require an explanation of 1–500 characters.';
  END IF;
  IF item.status <> 'pending' THEN
    IF item.reviewer_id = p_actor_id AND (
      (p_action = 'approve' AND item.status IN ('checking', 'approved', 'closed')
        AND (item.reviewed_source_id IS NOT DISTINCT FROM p_source_id OR (p_source_id IS NULL AND item.submitted_source_id IS NULL)))
      OR (p_action = 'decline' AND item.status = 'declined' AND item.decision_reason = p_reason)) THEN
      RETURN jsonb_build_object('success', true, 'item', public.staff_metastrike_item(item, m),
        'projection', CASE WHEN item.status = 'approved' THEN jsonb_build_object(
          'strikesUsed', m.strikes_used, 'metastrikesUsed', m.metastrikes_used, 'month', m.strike_cycle_month) END);
    END IF;
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'This request has already been decided.';
  END IF;

  IF p_action = 'decline' THEN
    next_status := 'declined';
    explanation := p_reason;
  ELSE
    SELECT * INTO nightly FROM public.nightly_strike_logs
      WHERE target_member_id = m.id AND sleep_cycle_date = item.cycle_date::text;
    live_source := CASE WHEN nightly.record_type = 'strike' THEN nightly.id END;
    IF (p_source_id IS NOT NULL AND live_source IS DISTINCT FROM p_source_id)
      OR (item.submitted_source_id IS NOT NULL AND live_source IS DISTINCT FROM item.submitted_source_id
        AND (live_source IS NOT NULL OR NOT public.metastrike_no_strike(m, item.cycle_date))) THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The nightly strike source changed. Refresh before deciding.';
    END IF;
    IF NOT m.is_active THEN
      next_status := 'closed';
      explanation := 'This profile is inactive.';
    ELSIF nightly.record_type = 'metastrike' THEN
      next_status := 'closed';
      explanation := 'This cycle already has a Metastrike.';
    ELSIF live_source IS NULL THEN
      IF public.metastrike_no_strike(m, item.cycle_date) THEN
        next_status := 'closed';
        explanation := 'This cycle has no strike to excuse.';
      ELSE
        PERFORM public.metastrike_check_cycle_snapshot(m, p_context, now_at);
        IF (p_context->>'cutoff') IS NULL OR (p_context->>'anchor') IS NULL
          OR item.cycle_date < (p_context->>'anchor')::date
          OR now_at >= least(item.cutoff_at, (p_context->>'cutoff')::timestamptz) THEN
          next_status := 'checking';
        END IF;
      END IF;
    END IF;
  END IF;

  IF next_status = 'approved' THEN
    PERFORM public.ensure_strike_pass_month(m, item.charge_month);
    quota := public.metastrike_quota(m, item.charge_month);
    IF (quota->>'used')::integer >= 3 OR (quota->>'used')::integer + (quota->>'reserved')::integer > 3 THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'This month no longer has an available Metastrike slot.';
    END IF;
    pass_id := COALESCE(nightly.id, gen_random_uuid());
  END IF;

  UPDATE public.metastrike_requests SET status = next_status, decided_at = now_at, reviewer_id = p_actor_id,
    decision_reason = explanation, reviewed_source_id = live_source, pass_source_id = pass_id
    WHERE member_id = item.member_id AND id = item.id AND status = 'pending' RETURNING * INTO STRICT item;

  IF next_status = 'approved' THEN
    projection := public.record_reviewed_pass(m, item, now_at);
  END IF;
  RETURN jsonb_build_object('success', true, 'item', public.staff_metastrike_item(item, m), 'projection', projection);
END;
$$;

-- Called under the same member lock as nightly writes. A retry sees a terminal request.
CREATE OR REPLACE FUNCTION public.settle_checking_metastrike(m public.members, cycle date)
RETURNS boolean LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  item public.metastrike_requests;
  nightly public.nightly_strike_logs;
  explanation text;
  now_at timestamptz := clock_timestamp();
BEGIN
  SELECT * INTO item FROM public.metastrike_requests
    WHERE member_id = m.id AND cycle_date = cycle AND status = 'checking';
  IF NOT FOUND THEN RETURN false; END IF;
  SELECT * INTO nightly FROM public.nightly_strike_logs WHERE target_member_id = m.id AND sleep_cycle_date = cycle::text;
  IF NOT m.is_active THEN
    explanation := 'This profile is inactive.';
  ELSIF nightly.record_type = 'metastrike' THEN
    explanation := 'This cycle already has a Metastrike.';
  ELSIF nightly.record_type = 'strike' THEN
    PERFORM public.ensure_strike_pass_month(m, item.charge_month);
    UPDATE public.metastrike_requests SET status = 'approved', settled_at = now_at,
      reviewed_source_id = nightly.id, pass_source_id = nightly.id
      WHERE id = item.id RETURNING * INTO item;
    PERFORM public.record_reviewed_pass(m, item, now_at);
    RETURN true;
  -- Dispatch can backfill the previous local night. Earlier nights without a strike are final.
  ELSIF public.metastrike_no_strike(m, cycle) OR (
    cycle < (now_at AT TIME ZONE public.punishment_member_zone(m, now_at, true))::date - 1
    AND NOT EXISTS (SELECT FROM public.cron_locks WHERE lock_key = 'notif:' || m.id || ':' || cycle || ':AUTO_BEDTIME_STRIKE'
      AND metadata->>'state' = 'processing' AND expires_at > now_at)
  ) THEN
    explanation := 'This cycle has no strike to excuse.';
  ELSE
    RETURN false;
  END IF;
  UPDATE public.metastrike_requests SET status = 'closed', settled_at = now_at, decision_reason = explanation
    WHERE id = item.id;
  RETURN true;
END;
$$;

-- Recheck durable evidence even after a restart, a skipped check-in cycle, or profile deactivation.
-- Busy members can be picked up on the next minute tick.
CREATE OR REPLACE FUNCTION public.reconcile_checking_metastrikes(p_member_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target record;
  m public.members;
BEGIN
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  FOR target IN SELECT r.member_id, r.cycle_date FROM public.metastrike_requests r
    WHERE r.status = 'checking' AND (p_member_id IS NULL OR r.member_id = p_member_id)
    ORDER BY r.member_id, r.cycle_date
  LOOP
    SELECT * INTO m FROM public.members WHERE id = target.member_id FOR NO KEY UPDATE SKIP LOCKED;
    IF FOUND THEN PERFORM public.settle_checking_metastrike(m, target.cycle_date); END IF;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_nightly_strike(
  p_member_id uuid, p_cycle text, p_month text, p_previous_type text, p_type text,
  p_reason text, p_now timestamptz, p_month_start timestamptz,
  p_strike_cutoff timestamptz, p_replacement_until timestamptz, p_moderator text, p_schedule_revision integer
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  activation timestamptz;
  m public.members%ROWTYPE;
  nightly public.nightly_strike_logs%ROWTYPE;
  cycle date := public.strike_cycle_day(p_cycle);
  local_day date;
  current_month date;
  cycle_month date;
  pass_month date;
  passes integer;
  projection jsonb;
  now_at timestamptz;
BEGIN
  SELECT activated_at INTO STRICT activation FROM public.punishment_rollout WHERE singleton FOR SHARE;
  IF activation IS NULL THEN
    projection := public.apply_legacy_nightly_strike(p_member_id, p_cycle, p_month, p_previous_type,
      p_type, p_reason, p_now, p_month_start);
    IF p_type = 'metastrike' THEN
      SELECT * INTO STRICT m FROM public.members WHERE id = p_member_id;
      UPDATE public.nightly_strike_logs SET pass_used_on = (p_now AT TIME ZONE public.strike_member_zone(m.timezone))::date
        WHERE target_member_id = p_member_id AND sleep_cycle_date = p_cycle;
    END IF;
    IF (p_type = 'clear' OR (p_type = 'metastrike' AND p_moderator IS NOT NULL)) AND cycle IS NOT NULL THEN
      INSERT INTO public.strike_moderator_corrections(member_id, cycle_date, action, actor, reason, details, recorded_at)
        VALUES (p_member_id, cycle, CASE WHEN p_type = 'clear' THEN 'clear_nightly' ELSE 'moderator_pass' END,
          p_moderator, p_reason, projection->'log', p_now);
    END IF;
    RETURN projection;
  END IF;
  IF cycle IS NULL THEN RAISE SQLSTATE 'PT400' USING MESSAGE = 'Invalid sleep cycle date.'; END IF;
  SELECT * INTO STRICT m FROM public.members WHERE id = p_member_id FOR NO KEY UPDATE;
  now_at := greatest(p_now, clock_timestamp());
  local_day := (now_at AT TIME ZONE public.punishment_member_zone(m, now_at, true))::date;
  current_month := date_trunc('month', local_day::timestamp)::date;
  cycle_month := date_trunc('month', cycle::timestamp)::date;
  SELECT * INTO nightly FROM public.nightly_strike_logs WHERE target_member_id = m.id AND sleep_cycle_date = p_cycle;
  IF p_type = 'strike' AND nightly.record_type IN ('strike', 'metastrike') THEN
    RETURN jsonb_build_object('reason', CASE WHEN nightly.record_type = 'strike' THEN 'already_issued' ELSE 'metastrike_active' END,
      'log', to_jsonb(nightly));
  END IF;
  IF p_type = 'clear' AND nightly.id IS NULL THEN RETURN '{}'::jsonb; END IF;
  IF nightly.record_type IS DISTINCT FROM p_previous_type THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'The nightly record changed. Refresh and retry.';
  END IF;

  IF p_type = 'strike' THEN
    IF m.strike_schedule_revision IS DISTINCT FROM p_schedule_revision OR m.pending_effective_at <= now_at THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'The sleep schedule changed. Re-evaluate the cycle with the current schedule.';
    END IF;
    IF cycle_month < date '2026-11-01' OR p_strike_cutoff < activation THEN
      RETURN jsonb_build_object('reason', 'cycle_before_activation');
    END IF;
    IF p_strike_cutoff IS NULL OR p_strike_cutoff > p_now OR p_replacement_until IS NULL THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'The strike cutoff or replacement deadline is invalid.';
    END IF;
    IF EXISTS (SELECT FROM public.strike_moderator_corrections
      WHERE member_id = m.id AND cycle_date = cycle AND action = 'clear_nightly') THEN
      RETURN jsonb_build_object('reason', 'moderator_cleared');
    END IF;
    IF NOT m.is_active OR (m.last_notified_stage = 'IN_BED_EARLY' AND m.last_notified_cycle_date = p_cycle)
       OR m.last_wake_cycle_date = p_cycle
       OR EXISTS (SELECT FROM public.notification_logs WHERE member_id = m.id
         AND local_date = cycle AND notification_type IN ('IN_BED_EARLY', 'WOKE_UP'))
       OR EXISTS (SELECT FROM public.sleep_logs WHERE member_id = m.id
         AND cycle_date = p_cycle AND (in_bed_at IS NOT NULL OR woke_up_at IS NOT NULL)) THEN
      RETURN jsonb_build_object('reason', 'already_checked_in');
    END IF;
  ELSIF p_type = 'metastrike' THEN
    IF nightly.record_type = 'strike' AND p_moderator IS NULL AND now_at >=
      COALESCE(nightly.replacement_until, public.legacy_strike_deadline(m, cycle)) THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'The window to replace this strike with a Metastrike has expired.';
    END IF;
    IF nightly.record_type = 'metastrike' THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'This cycle already has a pass.';
    END IF;
    -- A replacement uses the allowance for the sleep cycle it excuses.
    pass_month := CASE WHEN nightly.record_type = 'strike' THEN cycle_month ELSE current_month END;
    passes := public.ensure_strike_pass_month(m, pass_month);
    IF passes >= 3 THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'You have used all 3 Metastrikes for ' || to_char(pass_month, 'FMMonth YYYY') || '.';
    END IF;
    UPDATE public.strike_pass_months SET used = passes + 1 WHERE member_id = m.id AND month_start = pass_month;
    IF p_moderator IS NOT NULL THEN
      INSERT INTO public.strike_moderator_corrections(member_id, cycle_date, action, actor, reason, details, recorded_at)
        VALUES (m.id, cycle, 'moderator_pass', p_moderator, p_reason, to_jsonb(nightly), now_at);
    END IF;
  ELSIF p_type = 'clear' THEN
    IF nullif(btrim(p_moderator), '') IS NULL THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'Moderator identity is required to clear the nightly record.';
    END IF;
    IF nightly.record_type = 'metastrike' THEN
      pass_month := COALESCE(nightly.pass_charged_month, date_trunc('month', COALESCE(nightly.pass_used_on,
        (nightly.updated_at AT TIME ZONE public.strike_member_zone(m.timezone))::date)::timestamp)::date);
      passes := public.ensure_strike_pass_month(m, pass_month);
      UPDATE public.strike_pass_months SET used = greatest(passes - 1, 0)
        WHERE member_id = m.id AND month_start = pass_month;
    END IF;
    INSERT INTO public.strike_moderator_corrections(member_id, cycle_date, action, source_id, actor, reason, details, recorded_at)
      VALUES (m.id, cycle, 'clear_nightly', nightly.id, p_moderator, p_reason, to_jsonb(nightly), now_at);
  ELSE
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Invalid nightly record type.';
  END IF;

  IF p_type = 'clear' THEN
    DELETE FROM public.nightly_strike_logs WHERE id = nightly.id;
  ELSE
    INSERT INTO public.nightly_strike_logs(target_member_id, sleep_cycle_date, record_type, reason, created_at, updated_at,
      replacement_until, pass_used_on, pass_charged_month)
    VALUES (m.id, p_cycle, p_type, p_reason, now_at, now_at,
      CASE WHEN p_type = 'strike' THEN p_replacement_until END,
      CASE WHEN p_type = 'metastrike' THEN local_day END,
      CASE WHEN p_type = 'metastrike' THEN pass_month END)
    ON CONFLICT (target_member_id, sleep_cycle_date) DO UPDATE SET record_type = excluded.record_type,
      reason = excluded.reason, updated_at = excluded.updated_at, voter_ids = '[]'::jsonb,
      replacement_until = excluded.replacement_until, pass_used_on = excluded.pass_used_on,
      pass_charged_month = excluded.pass_charged_month
    RETURNING * INTO nightly;
  END IF;

  -- Resolve an accepted late request before creating tasks or returning a strike for notification.
  IF p_type = 'strike' AND public.settle_checking_metastrike(m, cycle) THEN
    SELECT * INTO STRICT nightly FROM public.nightly_strike_logs WHERE target_member_id = m.id AND sleep_cycle_date = p_cycle;
    RETURN jsonb_build_object('reason', 'metastrike_active', 'log', to_jsonb(nightly));
  END IF;
  PERFORM public.reconcile_punishments(m, cycle_month, now_at, p_moderator);
  projection := public.project_member_strikes(m, current_month);
  RETURN projection || jsonb_build_object('log', CASE WHEN p_type <> 'clear' THEN to_jsonb(nightly) END,
    'cycleStrikesUsed', (SELECT count(*) FROM public.verified_monthly_strikes(m, cycle_month)));
END;
$$;

REVOKE ALL ON FUNCTION public.record_reviewed_pass(public.members,public.metastrike_requests,timestamptz),
  public.settle_checking_metastrike(public.members,date), public.reconcile_checking_metastrikes(uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.reconcile_checking_metastrikes(uuid) TO service_role;

COMMIT;
