-- Allow Moderators to review Owner Metastrike requests through the existing workflow.
BEGIN;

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
      WHERE member_id = m.id AND cycle_date = p_cycle AND status = 'pending') THEN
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
    LEFT JOIN public.metastrike_requests r ON r.member_id = m.id AND r.cycle_date = day.cycle AND r.status = 'pending';
  RETURN jsonb_build_object('items', request_items, 'choices', window_items, 'submissions_open', is_open,
    'timezone', p_context->>'timezone', 'current_cycle', anchor, 'quota', public.metastrike_quota(m, p_month));
END;
$$;

CREATE OR REPLACE FUNCTION public.can_review_metastrike(p_actor_role text, p_target_role text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT (p_actor_role = 'owner' AND p_target_role IN ('member', 'moderator'))
    OR (p_actor_role = 'moderator' AND p_target_role IN ('member', 'owner'));
$$;

REVOKE ALL ON FUNCTION public.can_review_metastrike(text,text) FROM PUBLIC, anon, authenticated, service_role;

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
    WHERE r.id = p_id AND m.id <> p_actor_id
      AND public.can_review_metastrike(actor_role, m.role);
    IF items IS NULL THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Metastrike request not found.'; END IF;
    RETURN jsonb_build_object('item', items);
  END IF;
  SELECT count(*) INTO pending_count
    FROM public.metastrike_requests r JOIN public.members m ON m.id = r.member_id
    WHERE r.status = 'pending' AND m.id <> p_actor_id
      AND public.can_review_metastrike(actor_role, m.role);
  SELECT COALESCE(jsonb_agg(public.staff_metastrike_item(page.item, page.member)
    ORDER BY page.pending_at, page.decision_at DESC, page.id), '[]')
  INTO items FROM (
    SELECT r AS item, m AS member, CASE WHEN p_pending THEN r.submitted_at END AS pending_at,
      r.decided_at AS decision_at, r.id
    FROM public.metastrike_requests r JOIN public.members m ON m.id = r.member_id
    WHERE (r.status = 'pending') = p_pending AND m.id <> p_actor_id
      AND public.can_review_metastrike(actor_role, m.role)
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
      (p_action = 'approve' AND item.status IN ('approved', 'closed') AND item.reviewed_source_id IS NOT DISTINCT FROM p_source_id)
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
    IF live_source IS DISTINCT FROM p_source_id
      OR (live_source IS NOT NULL AND item.submitted_source_id IS NOT NULL AND live_source <> item.submitted_source_id) THEN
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
          RAISE SQLSTATE 'PT409' USING MESSAGE = 'The dispatcher has not confirmed this cycle yet. The request is still pending.';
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
    UPDATE public.strike_pass_months SET used = used + 1 WHERE member_id = m.id AND month_start = item.charge_month;
    -- The shared roster still reads nightly reasons. Keep the private request reason in the request record.
    INSERT INTO public.nightly_strike_logs(id, target_member_id, sleep_cycle_date, record_type, reason,
      created_at, updated_at, pass_used_on, pass_charged_month)
    VALUES (pass_id, m.id, item.cycle_date::text, 'metastrike', 'Approved Metastrike',
      now_at, now_at, item.cycle_date, item.charge_month)
    ON CONFLICT (target_member_id, sleep_cycle_date) DO UPDATE SET record_type = 'metastrike',
      reason = excluded.reason, updated_at = excluded.updated_at, voter_ids = '[]'::jsonb,
      replacement_until = NULL, pass_used_on = excluded.pass_used_on, pass_charged_month = excluded.pass_charged_month;
    PERFORM public.reconcile_punishments(m, item.charge_month, now_at, p_actor_id::text);
    projection := public.project_member_strikes(m, public.punishment_progress_month(m, now_at));
  END IF;
  RETURN jsonb_build_object('success', true, 'item', public.staff_metastrike_item(item, m), 'projection', projection);
END;
$$;

COMMIT;
