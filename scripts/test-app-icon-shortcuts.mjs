import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { createRequire } from 'node:module';
const { DateTime, Settings } = createRequire(import.meta.url)('luxon');
import { calculateSleepStreak, hasRosterSleepShield } from '../src/lib/sleepEngine.ts';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://quick-fixture.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'quick-test-key';
const { supabaseAdmin } = await import('../src/lib/db.ts');
const { createDatabaseSession, sessionDigest } = await import('./fixtures/member-session.mjs');
const { POST } = await import('../src/app/api/members/quick-sleep/route.ts');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
assert.deepEqual(JSON.parse(read('public/manifest.json')).shortcuts.map(x => x.url),
  ['/?action=in-bed', '/?action=wake-up', '/?action=schedule']);
const schema = read('supabase/schema.sql');
assert.ok(schema.includes(read('supabase/migrations/20261227_quick_sleep.sql')));
const db = new PGlite({ extensions: { pgcrypto } });
try {
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
  `);
  await db.exec(schema);
  await db.exec(`INSERT INTO members (discord_username, discord_id, journal_url, bedtime_local, timezone,
    weekend_bedtime_local, weekend_wake_time_local)
    VALUES ('Fox','1003','https://discord.com/channels/1/2','23:00','America/New_York','00:30','08:00')`);
  const one = async (sql, args) => (await db.query(sql, args)).rows[0];
  const profile = async () => (await one("SELECT to_jsonb(m) AS m FROM members m WHERE discord_id = '1003'")).m;
  const { id, discord_id } = await profile();
  const token = await createDatabaseSession(db, id, discord_id);
  const second = await createDatabaseSession(db, id, discord_id);
  supabaseAdmin.from = () => ({
    select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: await profile() }; },
  });
  supabaseAdmin.rpc = async (name, args) => {
    try {
      const sql = name === 'read_member_session' ? 'SELECT read_member_session($1,$2,$3) AS data'
        : 'SELECT quick_sleep($1,$2,$3,$4) AS data';
      return await one(sql, Object.values(args));
    } catch (error) {
      if (!['PT409', 'PT403'].includes(error.code)) console.error(error.message);
      return { error };
    }
  };
  const origin = 'http://localhost:3000';
  const post = (body, key = token) => POST(new Request(origin + '/api/members/quick-sleep', {
    method: 'POST', body: JSON.stringify(body), headers: { Origin: origin, Cookie: 'zcatchers_session=' + key },
  }));
  const bed = async () => ({ action: 'in-bed', expectedMemberId: id, expectedUpdatedAt: (await profile()).updated_at });
  const wake = async time => ({ ...await bed(), action: 'wake-up', mode: 'button', expectedInBedAt: time });
  const at = iso => { const ms = DateTime.fromISO(iso).toMillis(); Settings.now = () => ms; };
  const first = await bed();
  for (const extra of [{ staff_action: true }, { memberId: id }, { cycleDate: '2026-03-07' }, { wokeUpTime: '06:00' }]) {
    assert.equal((await post({ ...first, ...extra })).status, 400);
  }
  assert.equal((await post({ ...first, expectedMemberId: 'other' })).status, 401);
  assert.equal((await post(first, '')).status, 401);
  at('2026-03-07T23:29:00Z');
  assert.equal((await post(first)).status, 409);
  at('2026-03-08T04:50:00Z');
  // A failure after inserting the log must roll back every part of the transaction.
  await db.exec(`CREATE FUNCTION reject_receipt() RETURNS trigger LANGUAGE plpgsql AS $test$
    BEGIN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Simulated receipt failure'; END; $test$;
    CREATE TRIGGER reject_receipt BEFORE INSERT ON notification_logs
    FOR EACH ROW EXECUTE FUNCTION reject_receipt()`);
  assert.equal((await post(first)).status, 409);
  assert.equal(await one('SELECT * FROM sleep_logs WHERE member_id = $1', [id]), undefined);
  assert.equal((await profile()).updated_at, first.expectedUpdatedAt);
  await db.exec('DROP TRIGGER reject_receipt ON notification_logs');
  const attempts = await Promise.all([post(first), post(first, second)]);
  assert.deepEqual((await Promise.all(attempts.map(r => r.json()))).map(r => r.changed).sort(), [false, true]);
  const log = () => one('SELECT * FROM sleep_logs');
  const original = await log();
  assert.equal(original.target_bedtime, '00:30');
  assert.equal(original.cycle_date, '2026-03-07');
  assert.equal(original.in_bed_at.toISOString(), '2026-03-08T04:50:00.000Z');
  at('2026-03-08T05:10:00Z');
  assert.equal((await (await post(await bed())).json()).changed, false);
  assert.deepEqual(await log(), original);
  await db.query("SELECT cancel_own_sleep_check_in($1,$2,'2026-03-07',false,$3)", [id, discord_id, (await profile()).updated_at]);
  assert.equal((await post(first)).status, 409);
  assert.equal((await post(await bed())).status, 200);
  const replacement = await log();
  assert.equal(replacement.in_bed_local_time, '00:10');
  at('2026-03-08T10:10:00Z');
  assert.equal((await post(await wake(original.in_bed_at.toISOString()))).status, 409);
  const awake = await wake(replacement.in_bed_at.toISOString());
  const results = await Promise.all([post(awake), post(awake, second)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const completed = await log();
  assert.equal(completed.duration_minutes, 300);
  assert.equal(completed.woke_up_local_time, '06:10');
  assert.equal(completed.wake_source, 'button');
  assert.equal((await post(await bed())).status, 409);
  assert.deepEqual(await log(), completed);
  const receipts = (await db.query('SELECT notification_type, local_date::text AS day FROM notification_logs ORDER BY 1')).rows;
  assert.deepEqual(receipts.map(r => r.notification_type), ['IN_BED_EARLY', 'WOKE_UP']);
  assert.equal(calculateSleepStreak([receipts[0].day], DateTime.now().setZone('America/New_York')), 1);
  assert.equal(hasRosterSleepShield({ ...await profile(), is_woke_up: true }, DateTime.utc()), true);
  at('2026-03-09T02:00:00Z');
  assert.equal((await post(await bed())).status, 200);
  assert.equal((await profile()).last_wake_cycle_date, '2026-03-07');
  // Logout between the route lookup and the locked write must also fail.
  await db.query('UPDATE member_sessions SET revoked_at = now() WHERE token_digest = $1', [sessionDigest(second)]);
  await assert.rejects(db.query("SELECT quick_sleep($1,$2,'in-bed',$3)",
    [sessionDigest(second), (await profile()).updated_at, { member_id: id, cycle_date: '2026-03-08' }]), { code: 'PT403' });
  await db.exec('SET ROLE authenticated');
  await assert.rejects(db.query('SELECT quick_sleep(NULL,NULL,NULL,NULL)'), { code: '42501' });
} finally {
  Settings.now = () => Date.now();
  await db.close();
}
console.log('Quick sleep transactions and shortcut guards passed.');
