-- Preserve earned thresholds and separate pardons from completed work.
BEGIN;

ALTER TABLE public.punishments
  ADD COLUMN IF NOT EXISTS pardoned_at timestamptz,
  DROP CONSTRAINT punishments_status_check,
  ADD CONSTRAINT punishments_status_check CHECK (
    status IN ('pending', 'awaiting_assignment', 'assigned', 'completed', 'pardoned', 'canceled')
    AND (status = 'pardoned') = (pardoned_at IS NOT NULL)
  );

ALTER TABLE public.punishment_actions
  DROP CONSTRAINT punishment_actions_action_check,
  ADD CONSTRAINT punishment_actions_action_check CHECK (
    action IN ('earned', 'reopened', 'canceled', 'assigned', 'edited', 'completed', 'pardoned')
  );

CREATE OR REPLACE VIEW public.punishment_task_status AS
  SELECT p.id, p.member_id, p.earned_month, p.threshold_number, p.earned_cycle_date, p.qualified_at,
    p.assignable_at, p.status, p.title, p.instructions, p.assigned_at, p.completed_at, p.canceled_at, CASE
    WHEN rollout.reviewed_metastrikes_required AND p.status IN ('pending', 'awaiting_assignment')
      THEN CASE WHEN hold.active THEN 'pending' ELSE 'awaiting_assignment' END
    WHEN p.status = 'pending' AND p.assignable_at <= statement_timestamp() THEN 'awaiting_assignment'
    ELSE p.status END AS effective_status,
    hold.active AS metastrike_hold, p.due_at,
    public.punishment_member_zone(m, statement_timestamp()) AS member_timezone, p.pardoned_at
  FROM public.punishments p JOIN public.members m ON m.id = p.member_id
  JOIN public.punishment_rollout rollout ON rollout.singleton
  CROSS JOIN LATERAL (SELECT CASE WHEN rollout.reviewed_metastrikes_required
    AND p.status IN ('pending', 'awaiting_assignment', 'assigned')
    THEN public.metastrike_task_held(p, m, statement_timestamp(),
      rollout.metastrike_requests_open AND rollout.screens_visible AND p.status <> 'assigned')
    ELSE false END AS active) hold;

CREATE OR REPLACE FUNCTION public.get_member_punishments(p_member_id uuid, p_discord_id text, p_details boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members%ROWTYPE;
  local_month date;
  total integer;
  passes integer;
  open_items jsonb;
  history jsonb;
  open_count integer;
BEGIN
  SELECT * INTO m FROM public.members WHERE id = p_member_id AND discord_id = p_discord_id AND is_active;
  IF NOT FOUND THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in with the Discord account linked to this profile.';
  END IF;
  PERFORM public.require_punishment_visibility();
  open_count := public.count_open_punishments(m.id);
  IF NOT p_details THEN RETURN jsonb_build_object('open_count', open_count); END IF;

  local_month := public.punishment_progress_month(m, statement_timestamp());
  SELECT count(*) INTO total FROM public.verified_monthly_strikes(m, local_month);
  SELECT COALESCE(
    (SELECT used FROM public.strike_pass_months WHERE member_id = m.id AND strike_pass_months.month_start = local_month),
    public.legacy_strike_passes(m, local_month)
  ) INTO passes;

  SELECT
    COALESCE(jsonb_agg(to_jsonb(p) - 'effective_status' || jsonb_build_object('status', p.effective_status)
      ORDER BY earned_cycle_date, threshold_number, id) FILTER (WHERE p.status IN ('pending','awaiting_assignment','assigned')), '[]'),
    COALESCE(jsonb_agg(to_jsonb(p) - 'effective_status' ORDER BY COALESCE(pardoned_at, completed_at) DESC, id)
      FILTER (WHERE p.status IN ('completed', 'pardoned')), '[]')
    INTO open_items, history
  FROM public.punishment_task_status AS p WHERE p.member_id = m.id AND p.status <> 'canceled';

  RETURN jsonb_build_object('member_id', m.id, 'month', to_char(local_month, 'YYYY-MM'),
    'strikes_used', total, 'metastrikes_used', passes, 'strikes_toward_next', total % 3, 'strikes_per_punishment', 3,
    'open_count', open_count, 'open_items', open_items, 'history', history);
END;
$$;

CREATE OR REPLACE FUNCTION public.punishment_ledger_issues(p_month date DEFAULT date '2026-11-01')
RETURNS TABLE (member_id uuid, threshold_number integer, punishment_id uuid, issue text)
LANGUAGE sql VOLATILE SET search_path = '' AS $$
  -- The caller may have waited on the rollout lock past a replacement deadline.
  WITH verification_time AS MATERIALIZED (
    SELECT clock_timestamp() AS checked_at
  ), expected AS (
    SELECT m.id AS member_id, t.*
    FROM public.members AS m
    CROSS JOIN LATERAL public.earned_punishment_thresholds(m, p_month) AS t
  ), stored AS (
    SELECT p.* FROM public.punishments AS p WHERE p.earned_month = p_month
  ), compared AS (
    SELECT COALESCE(e.member_id, p.member_id) AS member_id,
      COALESCE(e.threshold_number, p.threshold_number) AS threshold_number, p.id AS punishment_id,
      CASE
        WHEN p.id IS NULL THEN 'missing_task'
        WHEN e.member_id IS NOT NULL AND p.status = 'canceled' THEN 'eligible_task_canceled'
        WHEN e.member_id IS NULL AND p.status NOT IN ('completed', 'pardoned', 'canceled') THEN 'ineligible_open_task'
        WHEN p.status IN ('pending', 'awaiting_assignment') AND
          (p.earned_cycle_date, p.qualified_at, p.assignable_at) IS DISTINCT FROM
          (e.earned_cycle_date, e.qualified_at, e.assignable_at) THEN 'unassigned_task_dates_differ'
        WHEN p.status = 'awaiting_assignment' AND p.assignable_at > (SELECT checked_at FROM verification_time)
          THEN 'task_assignable_before_deadline'
      END AS issue
    FROM expected AS e FULL JOIN stored AS p USING (member_id, threshold_number)
  )
  SELECT c.member_id, c.threshold_number, c.punishment_id, c.issue
  FROM compared AS c WHERE c.issue IS NOT NULL
  UNION ALL
  SELECT p.member_id, p.threshold_number, p.id, 'invalid_earned_action_count'
  FROM stored AS p
  WHERE (SELECT count(*) FROM public.punishment_actions AS a
    WHERE a.punishment_id = p.id AND a.action = 'earned') <> 1
  UNION ALL
  SELECT m.id, NULL::integer, NULL::uuid, 'missing_november_pass_balance'
  FROM public.members AS m
  CROSS JOIN public.punishment_rollout AS r
  WHERE p_month = date '2026-11-01' AND r.singleton AND m.created_at <= r.activated_at
    AND NOT EXISTS (SELECT FROM public.strike_pass_months AS b
      WHERE b.member_id = m.id AND b.month_start = p_month);
$$;

CREATE OR REPLACE FUNCTION public.update_punishment(
  p_id uuid, p_action text, p_actor text, p_title text, p_instructions text,
  p_cycle date, p_source uuid, p_reason text, p_request_id uuid, p_due_at timestamptz
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  m public.members%ROWTYPE;
  item public.punishment_task_status%ROWTYPE;
  correction_id uuid;
BEGIN
  -- Match the strike writers' rollout/member lock order. Visibility cannot
  -- change halfway through a write, and all writes for this member serialize.
  PERFORM FROM public.punishment_rollout WHERE singleton FOR SHARE;
  PERFORM public.require_punishment_visibility();
  SELECT * INTO item FROM public.punishment_task_status WHERE id = p_id;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Punishment not found.'; END IF;
  SELECT * INTO m FROM public.members WHERE id = item.member_id FOR NO KEY UPDATE;
  SELECT * INTO item FROM public.punishment_task_status WHERE id = p_id;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT404' USING MESSAGE = 'Punishment not found.'; END IF;
  IF nullif(btrim(p_actor), '') IS NULL THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Moderator identity is required.';
  END IF;

  IF p_action IN ('add_strike', 'remove_strike') THEN
    IF p_cycle IS NULL OR date_trunc('month', p_cycle::timestamp)::date <> item.earned_month
      OR p_request_id IS NULL OR (p_action = 'remove_strike') <> (p_source IS NOT NULL)
      OR nullif(btrim(p_reason), '') IS NULL OR length(p_reason) > 500 THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'Enter a date in the earned month, a reason, and a request ID. Removal requires a strike source.';
    END IF;
    correction_id := public.record_dated_strike_correction(m.id, p_cycle,
      'punishment:' || p_id || ':' || p_request_id, p_actor, p_reason, p_source);
  ELSIF p_action = 'pardon' THEN
    IF p_reason IS NULL OR p_reason !~ '[^[:space:]]' OR length(p_reason) > 500 THEN
      RAISE SQLSTATE 'PT400' USING MESSAGE = 'Enter a pardon reason of up to 500 characters.';
    END IF;
    -- The staff wrapper locked and authorized the target. A pending review
    -- blocks assignment and completion only. Leave the request untouched.
    IF item.status IN ('pending', 'awaiting_assignment', 'assigned') THEN
      UPDATE public.punishments SET status = 'pardoned', pardoned_at = clock_timestamp()
        WHERE id = p_id AND status IN ('pending', 'awaiting_assignment', 'assigned')
        RETURNING pardoned_at INTO item.pardoned_at;
      IF NOT FOUND THEN
        RAISE SQLSTATE 'PT409' USING MESSAGE = 'This punishment has changed. Refresh the queue.';
      END IF;
      INSERT INTO public.punishment_actions(punishment_id, action, actor, occurred_at, details)
        VALUES (p_id, 'pardoned', p_actor, item.pardoned_at,
          jsonb_build_object('reason', btrim(p_reason), 'previous_status', item.effective_status));
    ELSIF item.status = 'pardoned' THEN
      IF NOT EXISTS (SELECT FROM public.punishment_actions
        WHERE punishment_id = p_id AND action = 'pardoned'
          AND actor = p_actor AND details->>'reason' = btrim(p_reason)) THEN
        RAISE SQLSTATE 'PT409' USING MESSAGE = 'This punishment was already pardoned.';
      END IF;
    ELSE
      RAISE SQLSTATE 'PT409' USING MESSAGE = 'Only open punishments can be pardoned.';
    END IF;
  ELSIF p_action IN ('assign', 'edit', 'complete') THEN
    -- An immediate retry of the same saved assignment/edit should return the current state.
    IF item.status <> 'assigned' OR p_action = 'complete'
      OR (item.title, item.instructions, item.due_at) IS DISTINCT FROM
        (nullif(btrim(p_title), ''), nullif(btrim(p_instructions), ''), COALESCE(p_due_at, item.due_at)) THEN
      PERFORM public.manage_punishment_task(p_id, p_action, p_actor, p_title, p_instructions, p_due_at);
    END IF;
  ELSE
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Unknown punishment action.';
  END IF;
  SELECT * INTO STRICT item FROM public.punishment_task_status WHERE id = p_id;
  RETURN jsonb_build_object('success', true, 'item', to_jsonb(item) - 'effective_status'
      || jsonb_build_object('status', item.effective_status, 'member_name', m.discord_username),
    'open_count', public.count_open_punishments(m.id), 'correction_id', correction_id);
END;
$$;

COMMIT;
