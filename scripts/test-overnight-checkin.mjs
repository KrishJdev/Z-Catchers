import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://overnight.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
const { supabaseAdmin, clearInMemorySleepLogs } = await import('../src/lib/db.ts');
const { Settings } = await import('../src/lib/sleepEngine.ts');
const { GET: me } = await import('../src/app/api/auth/me/route.ts');
const { POST: shortcut } = await import('../src/app/api/members/quick-sleep/route.ts');
const { createDatabaseSession } = await import('./fixtures/member-session.mjs');
const { POST: bed } = await import('../src/app/api/members/in-bed/route.ts');
const { POST: wake } = await import('../src/app/api/members/wake-up/route.ts');
const { GET: roster } = await import('../src/app/api/members/route.ts');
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
  const migration = read('supabase/migrations/20270102_reconcile_sleep.sql');
  assert.ok(schema.includes(migration));
  await db.exec(schema.slice(0, schema.indexOf(migration)));
  await db.exec(migration);
  const { rows: [{ id: memberId }] } = await db.query(`
    INSERT INTO members (discord_username, discord_id, journal_url, bedtime_local, wake_time_local, timezone)
    VALUES ('Fox','1003','https://discord.com/channels/1/2','22:30','06:30','Asia/Kolkata') RETURNING id`);
  const token = await createDatabaseSession(db, memberId, '1003');
  let failedRead = false;
  let failedReceipt = false;
  // Adapt Supabase reads to the isolated one-member database. Use JSON for exact timestamp precision.
  supabaseAdmin.from = table => {
    const filters = [];
    let single = false;
    const query = {
      select: () => query, order: () => query, limit: () => query,
      maybeSingle: () => { single = true; return query; },
      not: (key, op, value) => { filters.push(row => row[key] !== value); return query; },
      gt: (key, value) => { filters.push(row => row[key] > value); return query; },
      eq: (key, value) => { filters.push(row => row[key] === value); return query; },
      in: (key, values) => { filters.push(row => values.includes(row[key])); return query; },
      gte: (key, value) => { filters.push(row => row[key] >= value); return query; },
      lte: (key, value) => { filters.push(row => row[key] <= value); return query; },
      then(resolve, reject) {
        if ((failedRead && table === 'sleep_logs') || (failedReceipt && table === 'notification_logs')) return resolve({ error: { message: 'offline' } });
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
    if (name === 'get_member_punishments') return { data: { open_count: 0 } };
    assert.ok(['read_member_session', 'quick_sleep', 'correct_own_wake', 'read_member_strike_projection', 'save_own_bedtime', 'complete_active_check_in', 'cancel_own_sleep_check_in'].includes(name));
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
      ...(body && { method: 'POST', body: JSON.stringify(handler === shortcut ? body : { memberId, ...body }) }),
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

  // A cold launch gets the exact saved bedtime before the dashboard loads.
  for (const receipt of ['missing', 'conflicting']) {
    evening();
    const saved = await call(bed, check);
    const damage = receipt === 'missing'
      ? 'DELETE FROM notification_logs WHERE member_id = $1'
      : "UPDATE notification_logs SET dispatched_at = dispatched_at + interval '2 minutes' WHERE member_id = $1";
    await db.query(damage, [memberId]);
    clearInMemorySleepLogs();
    morning();
    const { member } = await call(me);
    assert.equal(member.is_in_bed, true);
    assert.equal(member.in_bed_at, saved.in_bed_at);
    const request = {
      action: 'wake-up', mode: 'button', expectedMemberId: member.id,
      expectedUpdatedAt: member.updated_at, expectedInBedAt: member.in_bed_at,
    };
    assert.equal((await call(shortcut, request)).changed, true);
    assert.equal((await call(history)).logs[0].duration_minutes, 368);
    assert.equal((await call(me)).member.is_woke_up, true);
    await call(bed, { ...check, backToBed: true });
    await call(shortcut, request, 409);
    await call(bed, { action: 'cancel' });
  }

  // Drop a read after the sleep row has already been cached. A partial roster must never look valid.
  evening();
  const initial = await call(bed, check);
  await call(history);
  failedRead = true;
  await call(roster, null, 503);
  await call(me, null, 503);
  failedRead = false;
  failedReceipt = true;
  await call(roster, null, 503);
  await call(me, null, 503);
  failedReceipt = false;

  const shiftReceipt = () => db.exec(`UPDATE notification_logs SET dispatched_at = dispatched_at + interval '2 minutes'
    WHERE notification_type = 'IN_BED_EARLY'`);
  const verifyReceipt = async () => {
    const { rows } = await db.query(`SELECT dispatched_at = $2::timestamptz AS matches
      FROM notification_logs WHERE member_id=$1 AND notification_type='IN_BED_EARLY'`, [memberId, initial.in_bed_at]);
    assert.deepEqual(rows, [{ matches: true }]);
  };
  morning();
  await shiftReceipt();
  assert.equal((await call(bed, check)).in_bed_at, initial.in_bed_at);
  await verifyReceipt();
  await shiftReceipt();
  await call(wake, { expectedInBedAt: '2026-12-31T16:56:00Z' }, 409);
  assert.equal((await call(wake, { expectedInBedAt: initial.in_bed_at })).duration_minutes, 368);
  await verifyReceipt();

  const correct = { mode: 'manual', cycleDate: '2026-12-31', wokeUpTime: '04:30' };
  for (const damage of ['UPDATE sleep_logs SET in_bed_at=NULL, in_bed_local_time=NULL', 'DELETE FROM sleep_logs']) {
    await db.exec(damage);
    clearInMemorySleepLogs();
    const result = await call(wake, correct);
    assert.equal(result.duration_minutes, 366);
    assert.equal(result.sleep_log.in_bed_local_time, '22:24');
    assert.equal(Date.parse(result.sleep_log.in_bed_at), Date.parse(initial.in_bed_at));
    assert.equal(result.member.is_in_bed, false);
    await call(bed, check, 409);
  }
  await call(bed, { action: 'cancel' });

  for (const newerCompleted of [false, true]) {
    evening();
    await call(bed, check);
    Settings.now = () => Date.parse('2027-01-01T22:24:00+05:30');
    const latest = await call(bed, check);
    Settings.now = () => Date.parse('2027-01-02T04:32:00+05:30');
    if (newerCompleted) await call(wake, { mode: 'button' });
    const snapshot = async () => (await db.query(`SELECT m.last_wake_cycle_date, m.last_woke_up_at,
      m.last_notified_stage, m.last_notified_cycle_date, to_jsonb(s) AS latest
      FROM members m JOIN sleep_logs s ON m.id=s.member_id
      WHERE m.id=$1 AND s.cycle_date='2027-01-01'`, [memberId])).rows[0];
    const before = await snapshot();
    const result = await call(wake, correct);
    assert.equal(result.duration_minutes, 366);
    assert.equal(result.member.is_in_bed, !newerCompleted);
    assert.equal(result.member.is_woke_up, newerCompleted);
    assert.equal(result.member.last_wake_cycle_date, before.last_wake_cycle_date);
    if (!newerCompleted) assert.equal(Date.parse(result.member.in_bed_at), Date.parse(latest.in_bed_at));
    assert.deepEqual(await snapshot(), before);
    assert.equal((await call(history)).logs[0].woke_up_local_time, '04:30');
    if (!newerCompleted) assert.equal((await call(wake, { mode: 'button' })).duration_minutes, 368);
    await db.exec('DELETE FROM notification_logs; DELETE FROM sleep_logs; UPDATE members SET last_wake_cycle_date=NULL, last_woke_up_at=NULL, last_notified_stage=NULL, last_notified_cycle_date=NULL');
  }
} finally {
  await db.close();
}
