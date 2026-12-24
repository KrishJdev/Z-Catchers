import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const migration = readFileSync('supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql', 'utf8');
const schema = readFileSync('supabase/schema.sql', 'utf8');
const auditMigration = readFileSync('supabase/migrations/20261213_privilege_staff_correction_audit.sql', 'utf8');
const pushMigration = readFileSync('supabase/migrations/20261214_privilege_push_rotation_cutover.sql', 'utf8');
const migrationStart = schema.indexOf(migration);
assert.ok(migrationStart > 0, 'Mirror the hardening migration in the bootstrap schema.');

const db = new PGlite({ extensions: { pgcrypto } });
const withRole = async (role, run) => {
  await db.exec('SET ROLE ' + role);
  try {
    return await run();
  } finally {
    await db.exec('RESET ROLE');
  }
};

try {
  // Reproduce existing global and public-schema defaults, including service_role.
  await db.exec(`
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
    GRANT CREATE ON SCHEMA public TO PUBLIC;
    ALTER DEFAULT PRIVILEGES GRANT SELECT ON TABLES TO anon;
    ALTER DEFAULT PRIVILEGES GRANT EXECUTE ON FUNCTIONS TO authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon, authenticated, service_role;
  `);
  await db.exec(schema.slice(0, migrationStart));
  await db.exec(`
    GRANT SELECT (discord_id) ON public.members TO anon;
    GRANT SELECT ON public.punishment_task_status TO PUBLIC;
    GRANT EXECUTE ON FUNCTION public.set_moderator_with_session(uuid,text,text,integer,uuid,text,text)
      TO authenticated;
    CREATE FUNCTION public.grants_fixture(text) RETURNS text LANGUAGE sql AS 'SELECT $1';
    CREATE FUNCTION public.grants_fixture(integer) RETURNS integer LANGUAGE sql AS 'SELECT $1';
    INSERT INTO public.moderation_actions (actor_id, action)
      VALUES ('11111111-1111-1111-1111-111111111111', 'historical_action');
  `);
  const serviceGrants = async () => (await db.query(`
    SELECT c.oid::regclass::text AS object, a.privilege_type
    FROM pg_class c CROSS JOIN LATERAL aclexplode(c.relacl) a
    WHERE c.relnamespace = 'public'::regnamespace AND a.grantee = 'service_role'::regrole
    UNION ALL
    SELECT p.oid::regprocedure::text, a.privilege_type
    FROM pg_proc p CROSS JOIN LATERAL aclexplode(p.proacl) a
    WHERE p.pronamespace = 'public'::regnamespace AND a.grantee = 'service_role'::regrole
    ORDER BY 1, 2
  `)).rows;
  const originalServiceGrants = await serviceGrants();
  const extensionExecute = async () => (await db.query(
    "SELECT has_function_privilege('anon', 'public.digest(text,text)', 'EXECUTE') AS allowed",
  )).rows[0].allowed;
  assert.equal(await extensionExecute(), true);

  await db.exec(migration);
  await db.exec(migration);
  assert.deepEqual(await serviceGrants(), originalServiceGrants);
  assert.ok(schema.includes(auditMigration));
  assert.ok(schema.includes(pushMigration));
  await db.exec(auditMigration);
  await db.exec(pushMigration);
  assert.equal(await extensionExecute(), true);
  assert.equal((await db.query(
    "SELECT has_function_privilege('anon', 'auth.role()', 'EXECUTE') AS allowed",
  )).rows[0].allowed, true);

  // Future database objects created by the migration owner inherit the same boundary.
  await db.exec(`
    CREATE TABLE public.grants_fixture_table (id bigint GENERATED ALWAYS AS IDENTITY);
    CREATE VIEW public.grants_fixture_view AS SELECT id FROM public.grants_fixture_table;
    CREATE FUNCTION public.grants_fixture_future() RETURNS boolean LANGUAGE sql AS 'SELECT true';
  `);
  const browserGrants = await db.query(`
    WITH browser(role) AS (VALUES ('anon'), ('authenticated'))
    SELECT role, c.oid::regclass::text AS object
    FROM browser CROSS JOIN pg_class c
    WHERE c.relnamespace = 'public'::regnamespace AND (
      CASE WHEN c.relkind = 'S' THEN has_sequence_privilege(role, c.oid, 'SELECT, UPDATE, USAGE')
        WHEN c.relkind IN ('r','p','v','m','f') THEN
          has_table_privilege(role, c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
          OR has_any_column_privilege(role, c.oid, 'SELECT, INSERT, UPDATE, REFERENCES')
        ELSE false END
    )
    UNION ALL
    SELECT role, p.oid::regprocedure::text
    FROM browser CROSS JOIN pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace AND has_function_privilege(role, p.oid, 'EXECUTE')
      AND NOT EXISTS (SELECT FROM pg_depend WHERE classid = 'pg_proc'::regclass AND objid = p.oid AND deptype = 'e')
  `);
  assert.deepEqual(browserGrants.rows, []);
  for (const role of ['anon', 'authenticated']) {
    await withRole(role, async () => {
      for (const statement of [
        'SELECT discord_id FROM public.members',
        'SELECT * FROM public.punishment_task_status',
        'SELECT public.grants_fixture(1)',
        'SELECT public.grants_fixture_future()',
        'CREATE TABLE public.denied (id integer)',
      ]) {
        await assert.rejects(db.exec(statement), { code: '42501' });
      }
    });
  }

  const { rows: [owner, moderator, member] } = await db.query(`
    INSERT INTO public.members (discord_id, discord_username, role, journal_url, bedtime_local, timezone)
    VALUES ('1001', 'Owner', 'owner', 'https://discord.com/channels/1/2', '23:00', 'UTC'),
      ('1002', 'Moderator', 'moderator', 'https://discord.com/channels/1/2', '23:00', 'UTC'),
      ('1003', 'Member', 'member', 'https://discord.com/channels/1/2', '23:00', 'UTC')
    RETURNING id, discord_id, access_version, updated_at::text
  `);
  const moderatorDigest = 'a'.repeat(64);
  const memberDigest = 'b'.repeat(64);
  await withRole('service_role', async () => {
    for (const [profile, digest] of [[moderator, moderatorDigest], [member, memberDigest]]) {
      await db.query('SELECT public.create_member_session($1, $2, $3, $4, 900, 3600, 3600)',
        [profile.id, profile.discord_id, profile.access_version, digest]);
    }
    const activate = 'SELECT public.set_member_active($1, $2, $3, 900, $4, true, $5, false)';
    const args = [moderator.id, moderator.discord_id, moderatorDigest, member.id, member.access_version];
    await db.query(activate, args);
    await assert.rejects(db.query(activate, args), { code: 'PT409' });
    assert.equal((await db.query('SELECT public.read_member_session($1, 900, false) AS session', [memberDigest]))
      .rows[0].session, null);

    await db.query(`
      SELECT public.moderate_roster_member($1, $2, $1, 'edit_schedule', '{"bedtime_local":"22:00"}', $3)
    `, [owner.id, owner.discord_id, owner.updated_at]);
    const selfEdit = await db.query('SELECT bedtime_local FROM public.members WHERE id = $1', [owner.id]);
    assert.equal(selfEdit.rows[0].bedtime_local, '22:00');
    await assert.rejects(db.query('SELECT details FROM public.moderation_actions'), { code: '42501' });
  });

  const { rows: [historical, activation, selfEdit] } = await db.query(`
    SELECT actor_id, target_id, actor_discord_id, action, details FROM public.moderation_actions ORDER BY id
  `);
  assert.equal(historical.action, 'historical_action');
  assert.equal(historical.details, null);
  assert.equal(activation.actor_id, moderator.id);
  assert.equal(activation.actor_discord_id, moderator.discord_id);
  assert.equal(activation.target_id, member.id);
  assert.deepEqual(activation.details, {
    before: { role: 'member', is_active: true }, after: { role: 'member', is_active: false },
  });
  assert.equal(selfEdit.actor_id, owner.id);
  assert.equal(selfEdit.target_id, owner.id);
  assert.equal(selfEdit.actor_discord_id, owner.discord_id);
  assert.equal(selfEdit.details.before.bedtime_local, '23:00');
  assert.equal(selfEdit.details.after.bedtime_local, '22:00');
  assert.doesNotMatch(JSON.stringify(selfEdit.details), /journal_url|passcode_hash|token_digest/);
  assert.equal((await db.query('SELECT count(*)::int AS count FROM public.moderation_actions')).rows[0].count, 3);

  const demo = (await db.query(`
    INSERT INTO public.members (discord_username, journal_url, bedtime_local, timezone)
    VALUES ('Demo', 'https://discord.com/channels/1/2', '23:00', 'UTC')
    RETURNING id, discord_username, discord_handle, journal_url
  `)).rows[0];
  const ownerDigest = 'c'.repeat(64);
  await withRole('service_role', async () => {
    await db.query('SELECT public.create_member_session($1, $2, $3, $4, 900, 3600, 3600)',
      [owner.id, owner.discord_id, owner.access_version, ownerDigest]);
    const deleteProfile = 'SELECT public.delete_member_with_session($1, $2, $3, 900, $4, $5)';
    const deletion = [owner.id, owner.discord_id, ownerDigest, member.id];
    await assert.rejects(db.query(deleteProfile, [...deletion, ' ']), { code: 'PT400' });
    await db.query(deleteProfile, [...deletion, 'Verified permanent removal']);
    const purge = 'SELECT public.purge_moderation_demo_members($1, $2, $3, $4) AS removed';
    assert.deepEqual((await db.query(purge, [owner.id, owner.discord_id, JSON.stringify([demo]), 'End of demo']))
      .rows[0].removed, [{ id: demo.id, discord_username: 'Demo' }]);
    assert.deepEqual((await db.query(purge, [owner.id, owner.discord_id, JSON.stringify([demo]), 'End of demo']))
      .rows[0].removed, []);
  });
  const { rows: destructiveAudit } = await db.query(`
    SELECT actor_discord_id, target_id, action, reason, details FROM public.moderation_actions
    WHERE action IN ('delete_member', 'purge_seed_member') ORDER BY id
  `);
  assert.deepEqual(destructiveAudit, [
    { actor_discord_id: owner.discord_id, target_id: member.id, action: 'delete_member', reason: 'Verified permanent removal',
      details: { before: { role: 'member', is_active: false }, after: null } },
    { actor_discord_id: owner.discord_id, target_id: demo.id, action: 'purge_seed_member', reason: 'End of demo',
      details: { before: { role: 'member', is_active: true }, after: null } },
  ]);

  console.log('Browser grants, RPC overloads, future defaults and transactional staff audit passed.');
} finally {
  await db.close();
}
