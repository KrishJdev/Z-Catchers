-- The scheduled dispatcher prunes both ticket types once per run.
-- CREATE OR REPLACE retains the existing service-role-only execute grant.
CREATE OR REPLACE FUNCTION public.issue_personal_push(p_member uuid, p_action text, p_cycle date,
  p_version timestamptz, p_start timestamptz)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE ref uuid;
BEGIN
  INSERT INTO public.personal_push_actions(member_id, action, cycle_date, member_version, expected_in_bed_at)
    VALUES (p_member, p_action, p_cycle, p_version, p_start) RETURNING id INTO ref;
  RETURN ref;
END;
$$;
