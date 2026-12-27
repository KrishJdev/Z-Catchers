BEGIN;
ALTER TABLE public.reminder_actions
  DROP CONSTRAINT reminder_peer,
  -- Unlink cancels delivery but retains the member's unique cycle reservation.
  ADD COLUMN subscription_id uuid REFERENCES public.push_subscriptions ON DELETE SET NULL,
  ADD COLUMN issued_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  ADD COLUMN due_at timestamptz,
  ADD COLUMN claimed_at timestamptz,
  ADD CHECK (member_id = target_id OR (subscription_id IS NULL AND due_at IS NULL));
CREATE UNIQUE INDEX one_snooze_per_cycle ON public.reminder_actions(member_id, cycle_date)
  WHERE due_at IS NOT NULL;
CREATE INDEX pending_snoozes ON public.reminder_actions(due_at) WHERE claimed_at IS NULL AND due_at IS NOT NULL;

CREATE FUNCTION public.consume_snooze(p_digest text, p_ref uuid, p_cycle date,
  p_bedtime timestamptz, p_version timestamptz)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  t public.reminder_actions;
  due timestamptz;
BEGIN
  t := public.lock_reminder(p_digest,p_ref,false,p_cycle,p_bedtime,p_version);
  IF t.changed IS NOT NULL THEN RETURN jsonb_build_object('changed',t.changed); END IF;
  due := clock_timestamp() + interval '10 minutes';
  IF due >= t.expires_at OR due >= t.issued_at + interval '40 minutes'
    OR NOT EXISTS (SELECT FROM public.push_subscriptions WHERE id = t.subscription_id
      AND member_id = t.member_id AND notify_personal) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Snooze unavailable.';
  END IF;
  BEGIN
    UPDATE public.reminder_actions SET due_at = due, changed = true WHERE id = t.id;
  EXCEPTION WHEN unique_violation THEN
    UPDATE public.reminder_actions SET changed = false WHERE id = t.id;
    RETURN jsonb_build_object('changed',false);
  END;
  RETURN jsonb_build_object('changed',true);
END;
$$;

-- Claim before sending. Never retry a network request whose delivery is uncertain.
CREATE FUNCTION public.claim_snoozes(p_member uuid)
RETURNS SETOF public.reminder_actions LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.reminder_actions SET claimed_at = statement_timestamp()
  WHERE id IN (
    SELECT id FROM public.reminder_actions
    WHERE subscription_id IS NOT NULL AND claimed_at IS NULL
      AND due_at <= statement_timestamp() AND expires_at > statement_timestamp()
      AND (p_member IS NULL OR member_id = p_member)
    ORDER BY due_at LIMIT 100 FOR UPDATE SKIP LOCKED
  ) RETURNING *;
$$;
-- Only the worker that failed verification can release this attempt.
CREATE FUNCTION public.release_snooze_claim(p_ref uuid, p_claimed_at timestamptz)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.reminder_actions SET claimed_at = NULL
  WHERE id = p_ref AND claimed_at = p_claimed_at AND subscription_id IS NOT NULL
    AND expires_at > statement_timestamp();
$$;
REVOKE ALL ON FUNCTION public.consume_snooze(text,uuid,date,timestamptz,timestamptz),
  public.release_snooze_claim(uuid,timestamptz), public.claim_snoozes(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_snooze(text,uuid,date,timestamptz,timestamptz),
  public.release_snooze_claim(uuid,timestamptz), public.claim_snoozes(uuid) TO service_role;
COMMIT;
