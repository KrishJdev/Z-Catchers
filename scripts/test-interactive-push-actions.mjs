import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { createRequire } from 'node:module';
const { DateTime, Settings } = createRequire(import.meta.url)('luxon');
import vm from 'node:vm';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://quick-fixture.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'quick-test-key';
const { supabaseAdmin } = await import('../src/lib/db.ts');
const { createDatabaseSession, sessionDigest } = await import('./fixtures/member-session.mjs');
const { POST } = await import('../src/app/api/push/action/route.ts');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const schema = read('supabase/schema.sql');
assert.ok(schema.includes(read('supabase/migrations/20261228_personal_push_actions.sql')));
assert.ok(schema.includes(read('supabase/migrations/20261229_community_push.sql')));
assert.ok(schema.includes(read('supabase/migrations/20261230_push_snooze.sql')));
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

  const { sendPushNotification, webpush } = await import('../src/lib/pushServer.ts');
  supabaseAdmin.from = table => ({
    select() { return this; }, eq(key, value) { this[key] = value; return this; },
    insert(row) { this.row = row; return this; },
    async single() {
      return { data: await one('INSERT INTO reminder_actions(member_id,target_id,cycle_date,bedtime,expires_at,subscription_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', Object.values(this.row)) };
    },
    async maybeSingle() {
      if (table === 'reminder_actions') return { data: await one('SELECT target_id FROM reminder_actions WHERE id=$1 AND member_id=$2', [this.id, this.member_id]) };
      return { data: table === 'members' ? await profile() :
        await one('SELECT * FROM personal_push_actions WHERE id=$1 AND member_id=$2 AND action=$3',
          [this.id, this.member_id, this.action]) };
    },
  });
  supabaseAdmin.rpc = async (name, args) => {
    const sql = {
      read_member_session: 'SELECT read_member_session($1,$2,$3) AS data',
      consume_snooze: 'SELECT consume_snooze($1,$2,$3,$4,$5) AS data',
      consume_assist: 'SELECT consume_assist($1,$2,$3,$4,$5) AS data',
      issue_personal_push: 'SELECT issue_personal_push($1,$2,$3,$4,$5) AS data',
      consume_personal_push: 'SELECT consume_personal_push($1,$2,$3,$4) AS data',
    }[name];
    try { return await one(sql, Object.values(args)); }
    catch (error) { if (!['PT409','PT403'].includes(error.code)) console.error(error); return { error }; }
  };
  let payload;
  webpush.sendNotification = async (_, json) => { payload = JSON.parse(json); return { statusCode: 201 }; };
  async function issue(action = 'in_bed', start = null, cycle = '2026-03-07') {
    await sendPushNotification({ endpoint: 'fake', keys: {} }, {
      title: 'Reminder', body: 'Test', actions: action === 'in_bed' ? [{ action }] : [],
      personal: { memberId: id, version: (await profile()).updated_at, cycle, action, start },
    });
    assert.ok(!JSON.stringify(payload).includes(id));
    return { ref: payload.sleepRef, action };
  }
  const origin = 'http://localhost:3000';
  const post = (body, key = token) => POST(new Request(origin + '/api/push/action', {
    method: 'POST', body: JSON.stringify(body), headers: { Origin: origin, Cookie: 'zcatchers_session=' + key },
  }));
  Settings.now = () => Date.parse('2026-03-08T04:50:00Z');
  process.env.PERSONAL_PUSH_ACTIONS = 'false';
  assert.equal((await issue()).ref, undefined);
  assert.deepEqual(payload.actions, []);
  process.env.PERSONAL_PUSH_ACTIONS = 'true';
  assert.equal((await issue('wake_up')).ref, undefined);
  const expired = await issue();
  await db.exec("UPDATE personal_push_actions SET expires_at = now()");
  assert.equal((await post(expired)).status, 409);
  assert.equal((await post(await issue('in_bed', null, '2026-03-06'))).status, 409);
  const first = await issue();
  const other = await issue();
  assert.notEqual(first.ref, other.ref);
  assert.equal((await post(first, '')).status, 401);
  assert.equal((await post({ ...first, action: 'wake_up' })).status, 409);
  assert.equal((await post({ ...first, memberId: id })).status, 400);
  const foreign = await one("INSERT INTO members(discord_username,discord_id,journal_url,bedtime_local,timezone) VALUES ('Other','234','','23:00','UTC') RETURNING id");
  const foreignToken = await createDatabaseSession(db, foreign.id, '234');
  assert.equal((await post(first, foreignToken)).status, 409);
  await db.exec(`CREATE FUNCTION reject_consume() RETURNS trigger LANGUAGE plpgsql AS $test$
    BEGIN RAISE SQLSTATE 'PT409' USING MESSAGE = 'Simulated consumption failure'; END; $test$;
    CREATE TRIGGER reject_consume BEFORE UPDATE ON personal_push_actions
    FOR EACH ROW EXECUTE FUNCTION reject_consume()`);
  assert.equal((await post(first)).status, 409);
  assert.equal(await one('SELECT * FROM sleep_logs'), undefined);
  assert.equal(await one('SELECT * FROM notification_logs'), undefined);
  await db.exec('DROP TRIGGER reject_consume ON personal_push_actions');
  const attempts = await Promise.all([post(first), post(first, second), post(other)]);
  const [initial, repeat, independent] = await Promise.all(attempts.map(async r => (await r.json()).changed));
  assert.equal(initial, repeat);
  assert.deepEqual([initial, independent].sort(), [false, true]);
  const log = () => one('SELECT * FROM sleep_logs WHERE member_id=$1', [id]);
  const start = (await log()).in_bed_at.toISOString();
  process.env.PERSONAL_PUSH_ACTIONS = 'false';
  assert.equal((await post(first)).status, 503);
  process.env.PERSONAL_PUSH_ACTIONS = 'true';
  const wake = await issue('wake_up', start);
  assert.deepEqual(payload.actions.map(item => item.action), ['wake_up']);
  Settings.now = () => Date.parse('2026-03-08T12:10:00Z');
  assert.equal((await post(await issue('wake_up','2026-03-08T04:49:00Z'))).status, 409);
  assert.equal((await post(wake)).status, 200);
  const saved = await log();
  assert.equal(saved.wake_source, 'button');
  assert.equal((await (await post(wake)).json()).changed, true);
  assert.equal((await post(first)).status, 200);
  assert.deepEqual(await log(), saved);
  await db.query('UPDATE member_sessions SET revoked_at = now() WHERE token_digest=$1', [sessionDigest(second)]);
  await assert.rejects(db.query("SELECT consume_personal_push($1,$2,'wake-up',NULL)",
    [sessionDigest(second), wake.ref.slice(3)]), { code: 'PT403' });
  process.env.COMMUNITY_PUSH_ACTIONS = 'true';
  const { pushActionsFor } = await import('../src/lib/pushActions.ts');
  const bedtime = DateTime.fromISO('2026-03-08T05:30:00Z');
  Settings.now = () => bedtime.plus({ minutes: 2 }).toMillis();
  // Use the database clock for ticket expiry, with a fixed Luxon schedule for cycle tests.
  await db.exec("DELETE FROM sleep_logs; DELETE FROM notification_logs; UPDATE members SET last_wake_cycle_date=null, last_notified_stage=null");
  async function assist(url, cycle = '2026-03-07') {
    await sendPushNotification({ endpoint: 'fake', keys: {} }, {
      title: 'Peer', body: 'Test', actions: pushActionsFor('community_nag', url),
      peer: { recipient: foreign.id, target: id, cycle, bedtime },
    });
    assert.ok(!JSON.stringify(payload).includes(id));
    assert.deepEqual(payload.actions.map(a => a.action), url?.startsWith('https://discord.com/') ? ['open_journal','nagged'] : ['nagged']);
    await db.exec("UPDATE reminder_actions SET expires_at=now()+interval '20 minutes'");
    return { ref: payload.reminder, action: 'nagged' };
  }
  const peer = await assist('https://discord.com/channels/1/2');
  assert.equal((await post(peer)).status, 409);
  assert.equal((await post(await assist(null, '2026-03-06'), foreignToken)).status, 409);
  assert.equal((await post(peer, foreignToken)).status, 200);
  assert.equal((await (await post(peer, foreignToken)).json()).changed, true);
  assert.equal((await (await post(await assist('https://evil.test'), foreignToken)).json()).changed, false);
  assert.equal((await one("SELECT count(*)::int AS n FROM notification_logs WHERE notification_type LIKE 'NAG_ASSIST:%'")).n, 1);
  const subscription = (await one("INSERT INTO push_subscriptions(member_id,endpoint,p256dh_key,auth_key) VALUES ($1,'test','test','test') RETURNING id", [id])).id;
  async function snooze(minutes = 30, url = null, device = subscription) {
    await sendPushNotification({ endpoint: 'fake', keys: {} }, {
      title: 'Personal', body: 'Test', actions: pushActionsFor('bedtime_hit', url),
      personal: { memberId: id, version: (await profile()).updated_at, cycle: '2026-03-07', action: 'in_bed',
        snooze: { subscription: device, bedtime, deadline: bedtime.plus({ minutes }) } },
    });
    assert.equal(payload.personal, undefined);
    return { ref: payload.reminder, action: 'snooze' };
  }
  process.env.SNOOZE_PUSH_ACTIONS = 'true';
  assert.equal((await snooze(30, 'https://discord.com/channels/1/2')).ref, undefined);
  assert.deepEqual(payload.actions.map(a => a.action), ['in_bed', 'open_journal']);
  const noJournal = await snooze(30, null);
  assert.ok(noJournal.ref);
  assert.deepEqual(payload.actions.map(a => a.action), ['in_bed', 'snooze']);
  process.env.SNOOZE_PUSH_ACTIONS = 'false';
  assert.equal((await post(noJournal)).status, 503);
  process.env.SNOOZE_PUSH_ACTIONS = 'true';
  assert.equal((await snooze(12)).ref, undefined);
  const later = await snooze();
  assert.deepEqual(payload.actions.map(a => a.action), ['in_bed','snooze']);
  const another = await snooze(30, 'https://evil.test');
  await db.exec("UPDATE reminder_actions SET expires_at=now()+interval '20 minutes' WHERE subscription_id IS NOT NULL");
  await db.exec("UPDATE push_subscriptions SET notify_personal=false");
  assert.equal((await post(later)).status, 409);
  await db.exec("UPDATE push_subscriptions SET notify_personal=true");
  await db.query("UPDATE reminder_actions SET expires_at=now()+interval '9 minutes' WHERE id=$1", [noJournal.ref.slice(3)]);
  assert.equal((await post(noJournal)).status, 409);
  assert.equal((await post(later, foreignToken)).status, 409);
  assert.equal((await post({ ...later, action: 'nagged' })).status, 409);
  assert.equal((await (await post(later)).json()).changed, true);
  assert.equal((await (await post(later)).json()).changed, true);
  assert.equal((await (await post(another)).json()).changed, false);
  assert.ok((await one("SELECT due_at BETWEEN now()+interval '9 minutes' AND now()+interval '11 minutes' AS ok FROM reminder_actions WHERE due_at IS NOT NULL")).ok);
  const claim = () => db.query('SELECT * FROM claim_snoozes(NULL)');
  assert.equal((await claim()).rows.length, 0);
  await db.exec("UPDATE reminder_actions SET due_at=now() WHERE due_at IS NOT NULL");
  const claims = (await Promise.all([claim(), claim()])).flatMap(r => r.rows);
  assert.equal(claims.length, 1);
  const release = 'SELECT release_snooze_claim($1,$2)';
  // Preserve PostgreSQL microseconds, as the dispatcher does with PostgREST strings.
  const { stamp } = await one('SELECT claimed_at::text AS stamp FROM reminder_actions WHERE id=$1', [claims[0].id]);
  await db.query(release, [claims[0].id, stamp]);
  assert.equal((await claim()).rows.length, 1);
  await db.query(release, [claims[0].id, stamp]);
  assert.equal((await claim()).rows.length, 0, 'Stale release cannot undo a newer claim');

  const deviceB = await one("INSERT INTO push_subscriptions(member_id,endpoint,p256dh_key,auth_key) VALUES ($1,'second','test','test') RETURNING id", [id]);
  const untouched = await snooze(30, null, deviceB.id);
  await db.query("UPDATE reminder_actions SET expires_at=now()+interval '20 minutes' WHERE id=$1", [untouched.ref.slice(3)]);
  await db.query('DELETE FROM push_subscriptions WHERE id=$1', [subscription]);
  assert.equal((await (await post(untouched)).json()).changed, false, 'Unlinking cannot grant a second snooze');
  await db.exec("UPDATE reminder_actions SET claimed_at=NULL, due_at=now() WHERE due_at IS NOT NULL");
  assert.equal((await claim()).rows.length, 0, 'Unlinked subscriptions cannot receive pending snoozes');
  await db.exec("UPDATE members SET last_notified_stage='IN_BED_EARLY', last_notified_cycle_date='2026-03-07'");
  assert.equal((await post(await assist(null), foreignToken)).status, 409);
  await db.exec('SET ROLE authenticated');
  await assert.rejects(db.query('SELECT * FROM reminder_actions'), { code: '42501' });
  await assert.rejects(db.query(release, [claims[0].id, stamp]), { code: '42501' });
  await assert.rejects(db.query('SELECT * FROM claim_snoozes(NULL)'), { code: '42501' });
  await assert.rejects(db.query('SELECT * FROM personal_push_actions'), { code: '42501' });
} finally {
  Settings.now = () => Date.now();
  await db.close();
}

for (const action of ['wake_up', 'nagged', 'snooze']) for (const scenario of ['closed', 'open', 'offline', 'lost-response', 'signed-out', 'display-error']) {
  const listeners = {}, notices = [], messages = [], requests = [];
  const origin = 'https://app.test';
  const client = { url: origin, focus: assert.fail, navigate: assert.fail, postMessage: m => messages.push(m.type) };
  const clients = { matchAll: async () => scenario === 'closed' ? [] : [client], openWindow: assert.fail };
  const self = {
    location: { origin }, clients, addEventListener: (name, fn) => listeners[name] = fn,
    registration: { async showNotification(title, options) {
      notices.push(options);
      if (scenario === 'display-error' && notices.length === 2) throw Error('Display unavailable');
    } },
  };
  const fetch = async (url, options) => {
    requests.push({ url, options });
    if (scenario === 'offline') throw Error('Offline');
    if (scenario === 'signed-out') return { ok: false };
    return { ok: true, async json() {
      if (scenario === 'lost-response') throw Error('Response lost after commit');
      return { success: true, changed: true };
    } };
  };
  vm.runInNewContext(read('public/sw.js'), { self, clients, fetch, URL, console, AbortController, setTimeout, clearTimeout });
  let work;
  const waitUntil = p => { work = p; };
  const ref = 'v1.12345678-abcd-4000-9000-123456789012';
  listeners.push({ data: { json: () => ({ sleepRef: action === 'wake_up' ? ref : undefined, reminder: action !== 'wake_up' ? ref : undefined, actions: [{ action }] }) }, waitUntil });
  await work;
  listeners.notificationclick({ notification: { data: notices[0].data, close() {} }, action, waitUntil });
  await work;
  assert.equal(requests.length, 1);
  const [{ url, options }] = requests;
  assert.equal(url, '/api/push/action');
  assert.equal(options.method, 'POST');
  assert.equal(options.credentials, 'same-origin');
  assert.deepEqual(JSON.parse(options.body), { action, ref });
  assert.equal(notices.length, 2);
  assert.match(notices[1].body, ['offline','lost-response','signed-out'].includes(scenario) ? /review/ : action === 'nagged' ? /Assist recorded/ : action === 'snooze' ? /Snoozed/ : /Wake-up saved/);
  assert.deepEqual(messages, scenario === 'closed' ? [] : ['SLEEP_STATUS_CHANGED']);
}
