-- Apply the same live accountability permissions to staff queue reads and writes.
BEGIN;

CREATE OR REPLACE FUNCTION public.can_use_accountability(
  p_actor_id uuid, p_actor_role text, p_target_id uuid, p_target_role text
) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT p_target_role IN ('owner', 'moderator', 'member')
    AND (p_actor_role = 'owner' OR (p_actor_role = 'moderator' AND p_actor_id <> p_target_id));
$$;

CREATE OR REPLACE FUNCTION public.can_access_staff_punishment(p_actor_id uuid, p_actor_role text, target public.members)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT public.can_use_accountability(p_actor_id, p_actor_role, target.id, target.role)
    AND (target.is_active OR target.role = 'member' OR (p_actor_role = 'owner' AND target.role = 'moderator'));
$$;

CREATE OR REPLACE FUNCTION public.read_moderation_punishments(
  p_actor_id uuid, p_actor_discord_id text, p_id uuid, p_status text, p_offset integer
) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_role text;
  target public.members;
  items jsonb;
BEGIN
  SELECT role INTO actor_role FROM public.members
    WHERE id = p_actor_id AND discord_id = p_actor_discord_id AND is_active;
  IF actor_role IS NULL OR actor_role NOT IN ('owner', 'moderator') THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Your staff access has changed.';
  END IF;
  PERFORM public.require_punishment_visibility();
  IF p_id IS NOT NULL THEN
    SELECT m.* INTO target FROM public.members AS m
      JOIN public.punishment_task_status AS p ON p.member_id = m.id WHERE p.id = p_id;
    IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Punishment not found.'; END IF;
    IF NOT public.can_access_staff_punishment(p_actor_id, actor_role, target) THEN
      RAISE SQLSTATE 'PT403' USING MESSAGE = 'You cannot manage this profile.';
    END IF;
    RETURN public.get_moderator_punishments(p_id, p_status, p_offset);
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('awaiting_assignment', 'assigned', 'pending')
    OR p_offset IS NULL OR p_offset < 0 OR p_offset > 2147483597 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Invalid punishment queue filter.';
  END IF;
  SELECT COALESCE(jsonb_agg(to_jsonb(p) - 'effective_status'
    || jsonb_build_object('status', p.effective_status) ORDER BY earned_cycle_date, id), '[]') INTO items
  FROM (
    SELECT p.*, m.discord_username AS member_name FROM public.punishment_task_status AS p
      JOIN public.members AS m ON m.id = p.member_id
      WHERE p.effective_status = p_status AND public.can_access_staff_punishment(p_actor_id, actor_role, m)
      ORDER BY p.earned_cycle_date, p.id LIMIT 51 OFFSET p_offset
  ) AS p;
  RETURN CASE WHEN jsonb_array_length(items) > 50
    THEN jsonb_build_object('items', items - 50, 'next_offset', p_offset + 50)
    ELSE jsonb_build_object('items', items, 'next_offset', NULL) END;
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_punishment(
  p_actor_id uuid, p_actor_discord_id text, p_id uuid, p_action text, p_title text,
  p_instructions text, p_cycle date, p_source uuid,
  p_reason text, p_request_id uuid, p_due_at timestamptz
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target_id uuid;
  target public.members;
  actor_role text;
BEGIN
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  PERFORM public.require_punishment_visibility();
  SELECT member_id INTO target_id FROM public.punishment_task_status WHERE id = p_id;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Punishment not found.'; END IF;
  target := public.lock_staff_target(p_actor_id, p_actor_discord_id, target_id);
  SELECT role INTO STRICT actor_role FROM public.members WHERE id = p_actor_id;
  IF NOT public.can_access_staff_punishment(p_actor_id, actor_role, target) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'You cannot manage this profile.';
  END IF;
  -- Resolve ownership again after locking the profile, before changing the item.
  IF NOT EXISTS (SELECT FROM public.punishments WHERE id = p_id AND member_id = target.id) THEN
    RAISE SQLSTATE 'PT404' USING MESSAGE = 'Punishment not found.';
  END IF;
  RETURN public.update_punishment(p_id, p_action, p_actor_id::text, p_title, p_instructions,
    p_cycle, p_source, p_reason, p_request_id, p_due_at);
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_punishment(
  p_actor_id uuid, p_actor_discord_id text, p_id uuid, p_action text, p_title text DEFAULT NULL,
  p_instructions text DEFAULT NULL, p_cycle date DEFAULT NULL, p_source uuid DEFAULT NULL,
  p_reason text DEFAULT NULL, p_request_id uuid DEFAULT NULL
) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.moderate_punishment(p_actor_id, p_actor_discord_id, p_id, p_action, p_title, p_instructions,
    p_cycle, p_source, p_reason, p_request_id, NULL);
$$;

CREATE OR REPLACE FUNCTION public.read_moderation_strike_month(
  p_actor_id uuid, p_actor_discord_id text, p_member_id uuid, p_month date
) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_role text;
  target public.members;
BEGIN
  SELECT role INTO actor_role FROM public.members
    WHERE id = p_actor_id AND discord_id = p_actor_discord_id AND is_active;
  IF actor_role IS NULL OR actor_role NOT IN ('owner', 'moderator') THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Your staff access has changed.';
  END IF;
  SELECT * INTO target FROM public.members WHERE id = p_member_id;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Member not found.'; END IF;
  IF NOT public.can_use_accountability(p_actor_id, actor_role, target.id, target.role) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Another Moderator or the Owner can correct your strikes.';
  END IF;
  RETURN public.staff_strike_month(target, p_month);
END;
$$;

CREATE OR REPLACE FUNCTION public.moderate_dated_strike(
  p_actor_id uuid, p_actor_discord_id text, p_member_id uuid, p_action text,
  p_cycle date, p_source uuid, p_reason text, p_request_id uuid
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_role text;
  target public.members;
  correction_id uuid;
  activation timestamptz;
  current_month date;
  cycle_month date := date_trunc('month', p_cycle::timestamp)::date;
  charge_month date;
  correction_action text;
  already_recorded boolean;
  reconciliation_required boolean := false;
  legacy_count integer;
  evidence text := 'roster:' || p_request_id;
BEGIN
  IF p_cycle IS NULL OR p_request_id IS NULL OR p_action IS NULL
    OR p_action NOT IN ('add_strike', 'remove_strike')
    OR (p_action = 'remove_strike') <> (p_source IS NOT NULL)
    OR nullif(btrim(p_reason), '') IS NULL OR length(btrim(p_reason)) > 500 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Enter a cycle date, reason and request ID. Removal requires a strike source.';
  END IF;

  SELECT activated_at INTO STRICT activation FROM public.punishment_rollout WHERE singleton FOR SHARE;
  target := public.lock_staff_target(p_actor_id, p_actor_discord_id, p_member_id);
  SELECT role INTO STRICT actor_role FROM public.members WHERE id = p_actor_id;
  IF NOT public.can_use_accountability(p_actor_id, actor_role, target.id, target.role) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Another Moderator or the Owner can correct your strikes.';
  END IF;
  SELECT EXISTS (SELECT FROM public.strike_moderator_corrections WHERE evidence_key = evidence)
    INTO already_recorded;

  -- Same-member retries serialize on the member lock. The unique evidence key
  -- also rejects a simultaneous reuse of the UUID on a different profile.
  BEGIN
    correction_id := public.record_dated_strike_correction(target.id, p_cycle, evidence,
      p_actor_id::text, btrim(p_reason), p_source);
  EXCEPTION WHEN unique_violation THEN
    IF EXISTS (SELECT FROM public.strike_moderator_corrections WHERE evidence_key = evidence) THEN
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'This request ID already records a different correction.';
    END IF;
    RAISE;
  END;

  current_month := public.punishment_progress_month(target, statement_timestamp());
  -- The legacy dispatcher still uses the compatibility counters. Apply each
  -- correction once without deriving a balance from incomplete history.
  IF activation IS NULL AND NOT already_recorded THEN
    IF p_action = 'remove_strike' THEN
      -- Nightly charges belong to the recorded balance month, even when a
      -- timezone change temporarily moves the member's local calendar back.
      SELECT c.action, CASE WHEN c.action = 'clear_nightly' THEN
        COALESCE((c.details->>'legacy_strike_charge_month')::date,
          CASE WHEN h.issued_at IS NOT NULL AND NULLIF(h.issuance_timezone, '') IS NOT NULL THEN
            date_trunc('month', h.issued_at AT TIME ZONE public.strike_member_zone(h.issuance_timezone))::date END)
        WHEN cycle_month = current_month THEN cycle_month END
      INTO STRICT correction_action, charge_month
      FROM public.strike_moderator_corrections c
      LEFT JOIN public.nightly_strike_history h ON h.source_id = c.source_id AND h.record_type = 'strike'
      WHERE c.id = correction_id;
      IF correction_action = 'clear_nightly' AND charge_month IS NULL THEN
        UPDATE public.strike_moderator_corrections SET details = COALESCE(details, '{}'::jsonb)
          || jsonb_build_object('balance_reconciliation_required', true) WHERE id = correction_id;
      END IF;
    ELSIF cycle_month = current_month THEN
      charge_month := cycle_month;
      IF target.strike_cycle_month < to_char(current_month, 'YYYY-MM') THEN
        PERFORM public.refresh_member_strike_projection(target.id, statement_timestamp());
        SELECT * INTO target FROM public.members WHERE id = p_member_id;
      END IF;
    END IF;
    IF target.strike_cycle_month = to_char(charge_month, 'YYYY-MM') THEN
      legacy_count := greatest(0, greatest(target.strikes_used, target.strikes_count)
        + CASE WHEN p_action = 'add_strike' THEN 1 ELSE -1 END);
      UPDATE public.members SET strikes_used = legacy_count, strikes_count = legacy_count,
        updated_at = clock_timestamp() WHERE id = target.id RETURNING * INTO target;
    END IF;
  ELSIF activation IS NOT NULL AND NOT already_recorded THEN
    SELECT * INTO STRICT target FROM public.members WHERE id = p_member_id;
  END IF;

  IF p_action = 'remove_strike' THEN
    SELECT COALESCE(details @> '{"balance_reconciliation_required":true}'::jsonb, false)
      INTO STRICT reconciliation_required FROM public.strike_moderator_corrections WHERE id = correction_id;
  END IF;
  -- A retry can arrive after a timezone change makes its saved month unavailable.
  RETURN public.staff_strike_month(target, least(cycle_month, current_month))
    || jsonb_build_object('success', true, 'correction_id', correction_id,
      'balance_reconciliation_required', reconciliation_required);
END;
$$;

CREATE OR REPLACE FUNCTION public.read_moderation_metastrikes(
  p_actor_id uuid, p_actor_discord_id text, p_id uuid DEFAULT NULL,
  p_pending boolean DEFAULT true, p_offset integer DEFAULT 0
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor_role text;
  items jsonb;
  pending_count integer;
BEGIN
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  actor_role := public.lock_moderation_actor(p_actor_id, p_actor_discord_id, false);
  IF p_pending IS NULL OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 2147483597 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Invalid Metastrike queue filter.';
  END IF;
  IF p_id IS NOT NULL THEN
    SELECT public.staff_metastrike_item(r, m) INTO items
    FROM public.metastrike_requests r JOIN public.members m ON m.id = r.member_id
    WHERE r.id = p_id
      AND public.can_use_accountability(p_actor_id, actor_role, m.id, m.role)
      AND (m.is_active OR public.can_review_metastrike(actor_role, m.role));
    IF items IS NULL THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.'; END IF;
    RETURN jsonb_build_object('item', items);
  END IF;
  SELECT count(*) INTO pending_count
    FROM public.metastrike_requests r JOIN public.members m ON m.id = r.member_id
    WHERE r.status = 'pending'
      AND public.can_use_accountability(p_actor_id, actor_role, m.id, m.role)
      AND (m.is_active OR public.can_review_metastrike(actor_role, m.role));
  SELECT COALESCE(jsonb_agg(public.staff_metastrike_item(page.item, page.member)
    ORDER BY page.pending_at, page.decision_at DESC, page.id), '[]')
  INTO items FROM (
    SELECT r AS item, m AS member, CASE WHEN p_pending THEN r.submitted_at END AS pending_at,
      r.decided_at AS decision_at, r.id
    FROM public.metastrike_requests r JOIN public.members m ON m.id = r.member_id
    WHERE (r.status = 'pending') = p_pending
      AND public.can_use_accountability(p_actor_id, actor_role, m.id, m.role)
      AND (m.is_active OR public.can_review_metastrike(actor_role, m.role))
    ORDER BY pending_at, decision_at DESC, r.id LIMIT 51 OFFSET p_offset
  ) page;
  RETURN jsonb_build_object('items', CASE WHEN jsonb_array_length(items) > 50 THEN items - 50 ELSE items END,
    'pending_count', pending_count, 'next_offset', CASE WHEN jsonb_array_length(items) > 50 THEN p_offset + 50 END);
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
  IF item.id IS NULL THEN
    PERFORM public.lock_moderation_actor(p_actor_id, p_actor_discord_id, false);
    RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.';
  END IF;
  m := public.lock_staff_target(p_actor_id, p_actor_discord_id, item.member_id);
  SELECT role INTO STRICT actor_role FROM public.members WHERE id = p_actor_id;
  IF NOT public.can_use_accountability(p_actor_id, actor_role, m.id, m.role)
    OR (NOT m.is_active AND NOT public.can_review_metastrike(actor_role, m.role)) THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'You cannot manage this profile.';
  END IF;
  SELECT * INTO item FROM public.metastrike_requests WHERE id = p_id AND member_id = m.id;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.'; END IF;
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

  INSERT INTO public.moderation_actions(actor_id, target_id, action)
    VALUES (p_actor_id, m.id, 'metastrike_' || p_action);

  IF next_status = 'approved' THEN
    projection := public.record_reviewed_pass(m, item, now_at);
  END IF;
  RETURN jsonb_build_object('success', true, 'item', public.staff_metastrike_item(item, m), 'projection', projection);
END;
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
          AND include_submission_window AND m.is_active
          -- The Luxon anchor can still be yesterday around midnight or while a check-in is open.
          AND cycle_date >= (SELECT value - 4 FROM local_day))) < task.threshold_number * 3
  FROM sources;
$$;

REVOKE ALL ON FUNCTION public.can_use_accountability(uuid,text,uuid,text),
  public.can_access_staff_punishment(uuid,text,public.members) FROM PUBLIC, anon, authenticated, service_role;

COMMIT;
