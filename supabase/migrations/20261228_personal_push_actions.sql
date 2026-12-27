BEGIN;
-- The recipient is also the target. Never persist a login credential here.
CREATE TABLE public.personal_push_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('in-bed', 'wake-up')),
  cycle_date date NOT NULL,
  member_version timestamptz NOT NULL,
  expected_in_bed_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (clock_timestamp() + interval '30 minutes'),
  changed boolean,
  CHECK ((action = 'wake-up') = (expected_in_bed_at IS NOT NULL))
);
CREATE INDEX personal_push_expiry ON public.personal_push_actions(expires_at);
ALTER TABLE public.personal_push_actions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.personal_push_actions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.personal_push_actions TO service_role;

CREATE FUNCTION public.issue_personal_push(p_member uuid, p_action text, p_cycle date,
  p_version timestamptz, p_start timestamptz)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE ref uuid;
BEGIN
  DELETE FROM public.personal_push_actions WHERE expires_at <= clock_timestamp();
  INSERT INTO public.personal_push_actions(member_id, action, cycle_date, member_version, expected_in_bed_at)
    VALUES (p_member, p_action, p_cycle, p_version, p_start) RETURNING id INTO ref;
  RETURN ref;
END;
$$;

CREATE FUNCTION public.consume_personal_push(p_digest text, p_ref uuid, p_action text, p_entry jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  ticket public.personal_push_actions;
  result jsonb;
BEGIN
  SELECT * INTO ticket FROM public.personal_push_actions WHERE id = p_ref;
  IF NOT FOUND THEN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Unknown action.'; END IF;
  -- Take the member lock first, in the same order as account deletion.
  PERFORM 1 FROM public.members WHERE id = ticket.member_id AND is_active FOR UPDATE;
  IF NOT FOUND OR (public.read_member_session(p_digest, 0, false)->>'memberId')
      IS DISTINCT FROM ticket.member_id::text THEN
    RAISE SQLSTATE 'PT403' USING MESSAGE = 'Sign in again.';
  END IF;
  SELECT * INTO ticket FROM public.personal_push_actions WHERE id = p_ref FOR UPDATE;
  IF NOT FOUND OR ticket.expires_at <= clock_timestamp() OR ticket.action IS DISTINCT FROM p_action THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Review sleep status.';
  END IF;
  IF ticket.changed IS NOT NULL THEN RETURN jsonb_build_object('changed', ticket.changed); END IF;
  IF ticket.member_id IS DISTINCT FROM (p_entry->>'member_id')::uuid
    OR ticket.cycle_date IS DISTINCT FROM (p_entry->>'cycle_date')::date
    OR (p_action = 'wake-up' AND ticket.expected_in_bed_at IS DISTINCT FROM (p_entry->>'in_bed_at')::timestamptz) THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Sleep cycle changed.';
  END IF;
  result := public.quick_sleep(p_digest, ticket.member_version, p_action, p_entry);
  UPDATE public.personal_push_actions SET changed = (result->>'changed')::boolean WHERE id = p_ref;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.issue_personal_push(uuid,text,date,timestamptz,timestamptz),
  public.consume_personal_push(text,uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_personal_push(uuid,text,date,timestamptz,timestamptz),
  public.consume_personal_push(text,uuid,text,jsonb) TO service_role;
COMMIT;
