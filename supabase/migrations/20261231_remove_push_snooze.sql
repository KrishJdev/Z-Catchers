BEGIN;
DROP FUNCTION public.consume_snooze(text,uuid,date,timestamptz,timestamptz),
  public.release_snooze_claim(uuid,timestamptz), public.claim_snoozes(uuid);

-- Self-targeted tickets were only used for snoozes. Keep all community assists.
ALTER TABLE public.reminder_actions
  ADD CONSTRAINT reminder_peer CHECK (member_id <> target_id) NOT VALID;
DELETE FROM public.reminder_actions WHERE member_id = target_id;
ALTER TABLE public.reminder_actions VALIDATE CONSTRAINT reminder_peer;
ALTER TABLE public.reminder_actions
  DROP COLUMN subscription_id,
  DROP COLUMN issued_at,
  DROP COLUMN due_at,
  DROP COLUMN claimed_at;
COMMIT;
