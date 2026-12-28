import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://overnight.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
const { supabaseAdmin, clearInMemorySleepLogs } = await import('../src/lib/db.ts');
const { Settings } = await import('../src/lib/sleepEngine.ts');
const { createFixtureSession } = await import('./fixtures/member-session.mjs');
const { POST: bed } = await import('../src/app/api/members/in-bed/route.ts');
const { POST: wake } = await import('../src/app/api/members/wake-up/route.ts');
const { GET: history } = await import('../src/app/api/members/sleep-history/route.ts');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const schema = read('supabase/schema.sql');
assert.ok(schema.includes(read('supabase/migrations/20270101_save_own_bedtime.sql')));
const db = new PGlite({ extensions: { pgcrypto } });
try {
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
  `);
  await db.exec(schema);
  const { rows: [{ id: memberId }] } = await db.query(`
    INSERT INTO members (discord_username, discord_id, journal_url, bedtime_local, wake_time_local, timezone)
    VALUES ('Fox','1003','https://discord.com/channels/1/2','22:30','06:30','Asia/Kolkata') RETURNING id`);
  const token = createFixtureSession({ memberId, discordId: '1003' });
  let failedRead = false;
  // Adapt Supabase reads to the isolated one-member database. Use JSON for exact timestamp precision.
  supabaseAdmin.from = table => {
    const filters = [];
    let single = false;
    const query = {
      select: () => query, order: () => query, limit: () => query,
      maybeSingle: () => { single = true; return query; },
      eq: (key, value) => { filters.push(row => row[key] === value); return query; },
      in: (key, values) => { filters.push(row => values.includes(row[key])); return query; },
      gte: (key, value) => { filters.push(row => row[key] >= value); return query; },
      lte: (key, value) => { filters.push(row => row[key] <= value); return query; },
      then(resolve, reject) {
        if (failedRead && table === 'sleep_logs') return resolve({ error: { message: 'offline' } });
        assert.ok(['members', 'sleep_logs', 'notification_logs', 'nightly_strike_logs'].includes(table));
        db.query(`SELECT to_jsonb(t) AS item FROM ${table} t`).then(({ rows }) => {
          const data = rows.map(row => row.item).filter(row => filters.every(test => test(row)));
          resolve({ data: single ? data[0] : data });
        }, reject);
      },
    };
    return query;
  };
  supabaseAdmin.rpc = async (name, args) => {
    assert.ok(['correct_own_wake', 'read_member_strike_projection', 'save_own_bedtime', 'complete_active_check_in', 'cancel_own_sleep_check_in'].includes(name));
    const params = Object.keys(args).map((key, i) => `${key} => $${i + 1}`).join(', ');
    try {
      const { rows } = await db.query(`SELECT ${name}(${params}) AS result`, Object.values(args));
      return { data: rows[0].result };
    } catch (error) {
      if (!['PT409', 'P0001'].includes(error.code)) throw error;
      return { error };
    }
  };
  const call = async (handler, body, status = 200) => {
    const res = await handler(new Request(`http://localhost:3000/?memberId=${memberId}&month=2026-12`, {
      headers: { Cookie: `zcatchers_session=${token}`, Origin: 'http://localhost:3000' },
      ...(body && { method: 'POST', body: JSON.stringify({ memberId, ...body }) }),
    }));
    const result = await res.json();
    assert.equal(res.status, status, JSON.stringify(result));
    return result;
  };
  const evening = () => Settings.now = () => Date.parse('2026-12-31T22:24:00+05:30');
  const morning = () => Settings.now = () => Date.parse('2027-01-01T04:32:00+05:30');
  const check = { action: 'check_in' };
  const failWrite = () => db.exec(`
    CREATE OR REPLACE FUNCTION reject_sleep() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'simulated failure'; END; $$;
    CREATE TRIGGER reject_write BEFORE INSERT OR UPDATE ON notification_logs
      FOR EACH ROW EXECUTE FUNCTION reject_sleep();`);
  const restore = () => db.exec('DROP TRIGGER reject_write ON notification_logs');
  evening();
  await failWrite();
  await call(bed, check, 503);
  await restore();
  assert.deepEqual((await call(history)).logs, []);
  for (const mode of ['button', 'guarded', 'manual']) {
    evening();
    const first = await call(bed, check);
    morning();
    clearInMemorySleepLogs();
    failedRead = true;
    await call(history, null, 503);
    failedRead = false;
    assert.equal((await call(bed, check)).in_bed_at, first.in_bed_at);
    if (mode === 'manual') await db.exec('DELETE FROM sleep_logs');
    const open = (await call(history)).logs;
    assert.equal(open[0].in_bed_local_time, '22:24');
    assert.equal(open[0].duration_minutes, null);
    const body = mode === 'guarded' ? { expectedInBedAt: first.in_bed_at } :
      mode === 'manual' ? { mode, wokeUpTime: '04:32' } : { mode };
    await failWrite();
    await call(wake, body, 503);
    await restore();
    clearInMemorySleepLogs();
    assert.deepEqual((await call(history)).logs, open);
    assert.equal((await call(wake, body)).isDurable, true);
    clearInMemorySleepLogs();
    const logs = (await call(history)).logs;
    assert.deepEqual(logs.map(l => [l.cycle_date, l.in_bed_local_time, l.woke_up_local_time, l.duration_minutes]),
      [['2026-12-31', '22:24', '04:32', 368]]);
    const edit = { mode: 'manual', cycleDate: '2026-12-31', wokeUpTime: '04:31' };
    await failWrite();
    await call(wake, edit, 503);
    await restore();
    assert.deepEqual((await call(history)).logs, logs);
    assert.equal((await call(wake, edit)).duration_minutes, 367);
    if (mode === 'manual') {
      await db.exec('DELETE FROM sleep_logs');
      clearInMemorySleepLogs();
      assert.deepEqual((await call(history)).logs, [], 'A wake receipt prevents reopening a completed night');
    }
    await call(bed, check, 409);
    await call(bed, { ...check, backToBed: true });
    assert.equal((await call(history)).logs[0].in_bed_local_time, '04:32');
    await call(bed, { action: 'cancel' });
    assert.deepEqual((await call(history)).logs, []);
  }
} finally {
  await db.close();
}
