-- Close direct browser access and retain richer evidence for staff roster and activation writes.
BEGIN;
SET LOCAL search_path = pg_catalog;

-- Supabase can grant both global and schema-specific defaults. PostgreSQL's
-- built-in PUBLIC execute default can only be revoked at the global level.
ALTER DEFAULT PRIVILEGES REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;
REVOKE CREATE ON SCHEMA public FROM PUBLIC, anon, authenticated;

-- Application objects in public use the server Data API role. Include all
-- current overloads and sequences, while leaving extension objects alone.
DO $$
DECLARE
  object record;
BEGIN
  FOR object IN
    SELECT c.oid::regclass AS name, c.relkind = 'S' AS is_sequence
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')
      AND NOT EXISTS (SELECT FROM pg_depend d WHERE d.classid = 'pg_class'::regclass
        AND d.objid = c.oid AND d.deptype = 'e')
    ORDER BY c.oid
  LOOP
    EXECUTE format('REVOKE ALL ON %s %s FROM PUBLIC, anon, authenticated',
      CASE WHEN object.is_sequence THEN 'SEQUENCE' ELSE 'TABLE' END, object.name);
  END LOOP;

  FOR object IN
    SELECT p.oid::regprocedure AS signature
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND NOT EXISTS (SELECT FROM pg_depend d WHERE d.classid = 'pg_proc'::regclass
        AND d.objid = p.oid AND d.deptype = 'e')
    ORDER BY p.oid
  LOOP
    EXECUTE format('REVOKE ALL ON ROUTINE %s FROM PUBLIC, anon, authenticated', object.signature);
  END LOOP;
END;
$$;

-- Historical rows keep their original evidence. Audit snapshots deliberately
-- omit session credentials, journal links, and other profile details.
ALTER TABLE public.moderation_actions
  ADD COLUMN IF NOT EXISTS actor_discord_id text,
  ADD COLUMN IF NOT EXISTS details jsonb;

CREATE OR REPLACE FUNCTION public.staff_roster_audit_state(m public.members, action text)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT CASE
    WHEN action IN ('approve_cooldown', 'cancel_cooldown', 'edit_schedule') THEN
      jsonb_build_object('timezone', m.timezone, 'weekly_schedule', m.weekly_schedule,
        'bedtime_local', m.bedtime_local, 'wake_time_local', m.wake_time_local,
        'weekend_bedtime_local', m.weekend_bedtime_local, 'weekend_wake_time_local', m.weekend_wake_time_local,
        'pending_timezone', m.pending_timezone, 'pending_weekly_schedule', m.pending_weekly_schedule,
        'pending_bedtime_local', m.pending_bedtime_local, 'pending_wake_time_local', m.pending_wake_time_local,
        'pending_weekend_bedtime_local', m.pending_weekend_bedtime_local,
        'pending_weekend_wake_time_local', m.pending_weekend_wake_time_local,
        'pending_effective_at', m.pending_effective_at)
    WHEN action IN ('delete_member', 'toggle_active') THEN
      jsonb_build_object('role', m.role, 'is_active', m.is_active)
    ELSE jsonb_build_object('updated_at', m.updated_at)
  END;
$$;
REVOKE ALL ON FUNCTION public.staff_roster_audit_state(public.members,text)
  FROM PUBLIC, anon, authenticated, service_role;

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
BEGIN
  m := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id,
    p_action IN ('toggle_active', 'delete_member'),
    p_action IN ('approve_cooldown', 'cancel_cooldown', 'edit_member', 'edit_schedule'));
  before_state := public.staff_roster_audit_state(m, p_action);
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

  IF p_action <> 'delete_member' THEN
    after_state := public.staff_roster_audit_state(m, p_action);
  END IF;
  INSERT INTO public.moderation_actions (actor_id, target_id, action, actor_discord_id, details)
    VALUES (p_actor_id, m.id, p_action, p_actor_discord_id,
      jsonb_build_object('before', before_state, 'after', after_state));
  RETURN to_jsonb(m);
END;
$$;

CREATE OR REPLACE FUNCTION public.set_member_active(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_target_id uuid, p_expected_active boolean, p_expected_access_version uuid, p_active boolean
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  target public.members;
  before_state jsonb;
BEGIN
  IF p_expected_active IS NULL OR p_active IS NULL OR p_expected_access_version IS NULL
    OR p_expected_active = p_active THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Choose a change to the reviewed account status.';
  END IF;
  target := public.lock_staff_roster_target(p_actor_id, p_actor_discord_id, p_target_id, false, false);
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);
  IF target.is_active IS DISTINCT FROM p_expected_active OR target.access_version <> p_expected_access_version THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Account access changed. Refresh the roster and review it again.';
  END IF;
  before_state := public.staff_roster_audit_state(target, 'toggle_active');
  -- The member trigger checks admission blocks and revokes sessions in this same transaction.
  UPDATE public.members SET is_active = p_active, updated_at = statement_timestamp()
    WHERE id = target.id RETURNING * INTO target;
  INSERT INTO public.moderation_actions (actor_id, target_id, action, actor_discord_id, details)
    VALUES (p_actor_id, target.id, CASE WHEN p_active THEN 'reactivate_member' ELSE 'deactivate_member' END,
      p_actor_discord_id, jsonb_build_object('before', before_state,
        'after', public.staff_roster_audit_state(target, 'toggle_active')));
  RETURN to_jsonb(target);
END;
$$;

COMMIT;
