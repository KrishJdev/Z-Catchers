import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { DateTime } from 'luxon';

const migration = readFileSync('supabase/migrations/20261127_moderation_live_roles.sql', 'utf8');
const schema = readFileSync('supabase/schema.sql', 'utf8').replace('CREATE EXTENSION IF NOT EXISTS "pgcrypto";', '');
assert.ok(schema.includes(migration));
const db = new PGlite();
const roleSetup = `
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
`;
await db.exec(roleSetup);
await db.exec(schema.slice(0, schema.indexOf(migration)));
const { rows: [owner, mod, member, peer, candidate] } = await db.query(`
  INSERT INTO public.members (discord_username, discord_id, journal_url, bedtime_local, timezone, role)
  VALUES ('Owner', '1001', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'owner'),
    ('Moderator', '1002', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'moderator'),
    ('Member', '1003', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'member'),
    ('Peer', '1004', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'moderator'),
    ('Candidate', '1005', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'member')
  RETURNING *
`);
await db.query(`INSERT INTO public.strike_moderator_corrections
  (member_id, cycle_date, action, actor, reason, recorded_at)
  VALUES ($1, '2026-11-01', 'legacy_set_counts', 'master_mod', 'Historical correction', statement_timestamp())`, [member.id]);
await db.exec(migration); // Apply to an existing roster and historical audit.
const reviewMigration = readFileSync('supabase/migrations/20261129_staff_strike_corrections.sql', 'utf8');
assert.ok(schema.includes(reviewMigration));
await db.exec(readFileSync('supabase/migrations/20261128_punishment_diagnostics.sql', 'utf8'));
await db.exec(reviewMigration);
const strikePermissionsMigration = readFileSync('supabase/migrations/20261202_roster_strike_permissions.sql', 'utf8');
assert.ok(schema.includes(strikePermissionsMigration));
await db.exec(strikePermissionsMigration);
await db.exec(readFileSync('supabase/migrations/20261130_private_strike_history.sql', 'utf8'));
const followupMigration = readFileSync('supabase/migrations/20261203_staff_strikes_and_profile_history.sql', 'utf8');
assert.ok(schema.includes(followupMigration));
await db.exec(followupMigration);
const scheduleMigration = readFileSync('supabase/migrations/20261208_privilege_schedule_safety.sql', 'utf8');
assert.ok(schema.includes(scheduleMigration));
await db.exec(scheduleMigration);
await db.exec(readFileSync('supabase/migrations/20261210_privilege_sessions_and_activation.sql', 'utf8'));
await db.exec(readFileSync('supabase/migrations/20261211_privilege_privacy_and_admission.sql', 'utf8'));
await db.exec(readFileSync('supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql', 'utf8'));
await db.exec(readFileSync('supabase/migrations/20261213_privilege_staff_correction_audit.sql', 'utf8'));
assert.equal((await db.query("SELECT actor FROM public.strike_moderator_corrections WHERE reason = 'Historical correction'")).rows[0].actor,
  'master_mod');
assert.equal((await db.query("SELECT to_regprocedure('public.reserve_moderator_passcode_attempt(text,timestamptz)') AS fn")).rows[0].fn, null);

process.env.NODE_ENV = 'test';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://moderation-fixture.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'moderation-fixture-service-key';
process.env.SESSION_SECRET = 'moderation-fixture-session-secret';
process.env.MOD_SECRET_PASSCODE = 'retired-passcode';
process.env.MOD_DISCORD_IDS = member.discord_id;

const { supabaseAdmin } = await import('../src/lib/db.ts');
const { activeStrikeLog } = await import('../src/lib/strikes.ts');
const { getScheduleCooldownEffectiveAt, Settings } = await import('../src/lib/sleepEngine.ts');
const { createDatabaseSession } = await import('./fixtures/member-session.mjs');
const { pendingScheduleSnapshot } = await import('../src/lib/pendingSchedule.ts');
const { GET: authMe } = await import('../src/app/api/auth/me/route.ts');
const { GET: modRead, POST: modRoute } = await import('../src/app/api/mod/route.ts');
const { GET: memberPunishments } = await import('../src/app/api/members/punishments/route.ts');
const { GET: webhook, POST: webhookPost } = await import('../src/app/api/mod/webhook/route.ts');
const { POST: updateSchedule } = await import('../src/app/api/members/update-schedule/route.ts');
const { POST: cancelPending } = await import('../src/app/api/members/cancel-pending/route.ts');
const { POST: inBed } = await import('../src/app/api/members/in-bed/route.ts');
const { POST: wakeUp } = await import('../src/app/api/members/wake-up/route.ts');
const { POST: metastrike } = await import('../src/app/api/members/strikes/metastrike/route.ts');

let readFailure = false;
let beforeRpc;
const parameters = {
  read_moderation_strike_month: ['p_actor_id', 'p_actor_discord_id', 'p_member_id', 'p_month'],
  moderate_dated_strike: ['p_actor_id', 'p_actor_discord_id', 'p_member_id', 'p_action', 'p_cycle', 'p_source',
    'p_reason', 'p_request_id'],
  get_member_punishments: ['p_member_id', 'p_discord_id', 'p_details'],
  read_member_session: ['p_token_digest', 'p_idle_seconds', 'p_touch'],
  set_moderator_with_session: ['p_actor_id', 'p_actor_discord_id', 'p_session_digest', 'p_recent_seconds',
    'p_target_id', 'p_expected_role', 'p_new_role', 'p_expected_discord_id', 'p_expected_access_version'],
  delete_member_with_session: ['p_actor_id', 'p_actor_discord_id', 'p_session_digest', 'p_recent_seconds', 'p_target_id', 'p_reason'],
  set_member_active: ['p_actor_id', 'p_actor_discord_id', 'p_session_digest', 'p_recent_seconds', 'p_target_id',
    'p_expected_active', 'p_expected_access_version', 'p_active'],
  moderate_roster_member: ['p_actor_id', 'p_actor_discord_id', 'p_target_id', 'p_action',
    'p_updates', 'p_expected_updated_at', 'p_expected_pending'],
  moderate_sleep: ['p_actor_id', 'p_actor_discord_id', 'p_target_id', 'p_action', 'p_cycle',
    'p_now', 'p_expected_updated_at', 'p_entry', 'p_guarded', 'p_expected_in_bed_at', 'p_expected_sleep_updated_at'],
  cancel_own_sleep_check_in: ['p_member_id', 'p_discord_id', 'p_cycle', 'p_clear_pending', 'p_expected_updated_at'],
  cancel_own_pending_schedule: ['p_member_id', 'p_discord_id', 'p_expected_pending', 'p_cycle', 'p_expected_updated_at'],
  moderate_cancel_pending_check_in: ['p_actor_id', 'p_actor_discord_id', 'p_target_id', 'p_cycle',
    'p_now', 'p_expected_updated_at', 'p_expected_pending', 'p_reason'],
  queue_own_schedule: ['p_member_id', 'p_discord_id', 'p_expected_updated_at', 'p_updates',
    'p_expected_revision', 'p_expected_pending', 'p_reviewed_due'],
  read_member_strike_projection: ['p_member_id', 'p_now'],
  refresh_member_strike_projection: ['p_member_id', 'p_now'],
  moderate_strike_counts: ['p_actor_id', 'p_actor_discord_id', 'p_member_id', 'p_strikes', 'p_passes', 'p_relative', 'p_reason'],
  moderate_nightly_strike: ['p_actor_id', 'p_actor_discord_id', 'p_member_id', 'p_cycle', 'p_month',
    'p_previous_type', 'p_type', 'p_reason', 'p_now', 'p_month_start', 'p_strike_cutoff', 'p_replacement_until',
    'p_schedule_revision'],
};

const getMember = async id => (await db.query('SELECT * FROM public.members WHERE id = $1', [id])).rows[0];
supabaseAdmin.from = table => {
  const filters = [];
  let fields;
  const addFilter = (column, value) => filters.push([column, value]);
  const result = async () => {
    if (table === 'sleep_logs' || table === 'notification_logs' || table === 'nightly_strike_logs') {
      const conditions = filters.map(([key], index) => `${key} = $${index + 1}`).join(' AND ');
      const { rows } = await db.query('SELECT * FROM public.' + table +
        (conditions ? ' WHERE ' + conditions : ''), filters.map(([, value]) => value));
      return { data: JSON.parse(JSON.stringify(rows)), error: null };
    }
    assert.equal(table, 'members');
    if (readFailure) return { data: null, error: { message: 'Read unavailable' } };
    const conditions = filters.map(([key], i) => `${key} IS NOT DISTINCT FROM $${i + 1}`).join(' AND ');
    const values = filters.map(([, value]) => value);
    const predicate = conditions ? ' WHERE ' + conditions : '';
    const statement = fields
      ? 'UPDATE public.members SET ' + Object.keys(fields).map((key, i) => `${key} = $${values.length + i + 1}`).join(', ')
        + predicate + ' RETURNING *'
      : 'SELECT * FROM public.members' + predicate;
    const { rows } = await db.query(statement, [...values, ...Object.values(fields ?? {})]);
    return { data: JSON.parse(JSON.stringify(rows)), error: null };
  };
  return {
    select() { return this; },
    eq(key, value) { addFilter(key, value); return this; },
    is(key, value) { addFilter(key, value); return this; },
    in() { return this; },
    gte() { return this; },
    not() { return this; },
    lte() { return this; },
    order() { return this; },
    limit() { return this; },
    update(values) { fields = values; return this; },
    async maybeSingle() {
      const { data, error } = await result();
      return { data: data?.[0] ?? null, error };
    },
    single() { return this.maybeSingle(); },
    then(resolve, reject) { return result().then(resolve, reject); },
  };
};
supabaseAdmin.rpc = async (name, body) => {
  assert.ok(parameters[name], name);
  if (name === 'read_member_session' && readFailure) return { data: null, error: { code: '57014' } };
  if (beforeRpc && name !== 'read_member_session') {
    const prepare = beforeRpc;
    beforeRpc = undefined;
    await prepare();
  }
  const args = parameters[name].filter(key => key in body);
  try {
    const { rows: [{ result }] } = await db.query(
      `SELECT public.${name}(${args.map((key, i) => `${key} => $${i + 1}`).join(', ')}) AS result`,
      args.map(key => body[key]));
    return { data: result, error: null };
  } catch (error) {
    return { data: null, error };
  }
};

const session = (row, discordId = row.discord_id) => createDatabaseSession(db, row.id, discordId);
const ownerSession = await session(owner);
let modSession = await session(mod);
let memberSession = await session(member);
const origin = 'http://localhost:3000';
const request = (token, body, headers = {}) => new Request(origin + '/api/mod', {
  method: body === undefined ? 'GET' : 'POST',
  headers: { 'Content-Type': 'application/json', Origin: origin,
    ...(token && { Cookie: 'zcatchers_session=' + token }), ...headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});
async function expect(handler, status, token, body, headers) {
  const response = await handler(request(token, body, headers));
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  return data;
}

const realNow = Settings.now;
try {
  const edit = { action: 'edit_member', member_id: member.id, discord_username: 'Edited' };
  const retired = process.env.MOD_SECRET_PASSCODE;
  await expect(modRoute, 401, null, { ...edit, mod_passcode: retired }, { 'x-mod-passcode': retired });
  await expect(modRoute, 401, await session(mod, member.discord_id), edit);
  await expect(modRoute, 403, memberSession, edit);
  await expect(modRoute, 403, modSession, edit, { Origin: 'https://other.example' });
  await expect(modRoute, 403, modSession, edit, { Host: '[abc]' });
  await expect(webhookPost, 403, ownerSession, { action: 'test' }, { Host: '[abc]' });
  await expect(modRoute, 400, modSession, { action: 'verify' });
  await expect(modRoute, 400, ownerSession, { ...edit, role: 'owner' });
  await expect(modRoute, 400, ownerSession, { ...edit, is_moderator: true });
  await expect(modRoute, 403, modSession, { ...edit, member_id: peer.id });
  await expect(modRoute, 403, modSession, { ...edit, member_id: mod.id });
  await expect(modRoute, 200, ownerSession, { ...edit, member_id: owner.id, discord_username: 'Owner' });
  await expect(modRoute, 403, modSession, { action: 'toggle_active', member_id: member.id, is_active: false });
  await expect(modRoute, 403, ownerSession, { action: 'delete_member', member_id: owner.id, reason: 'Protected account fixture' });
  await expect(webhook, 401, null, undefined, { 'x-mod-passcode': retired });
  await expect(webhook, 403, modSession);
  await expect(webhookPost, 403, modSession, { action: 'test' });
  await expect(webhook, 200, ownerSession);
  assert.equal((await expect(authMe, 200, memberSession)).member.is_moderator, false);
  assert.equal((await expect(authMe, 200, modSession)).member.is_moderator, true);
  readFailure = true;
  await expect(modRoute, 503, modSession, edit);
  await expect(authMe, 503, modSession);
  readFailure = false;

  const beforeDst = DateTime.fromISO('2026-03-07T12:00', { zone: 'America/New_York' });
  const afterCooldown = getScheduleCooldownEffectiveAt(beforeDst);
  assert.equal(afterCooldown.diff(beforeDst, 'hours').hours, 48);
  assert.equal(afterCooldown.hour, 13);

  const editSelf = (row, bedtime) => ({ member_id: row.id, bedtime_local: bedtime, mod_passcode: retired });
  for (const row of [member, mod, owner]) {
    const start = DateTime.utc();
    const result = await expect(updateSchedule, 200, await session(row), editSelf(row, '22:45'));
    assert.equal(result.cooldown_applied, true);
    assert.ok(DateTime.fromISO(result.pending_effective_at) >= start.plus({ hours: 48 }));
    assert.equal((await getMember(row.id)).bedtime_local, '23:00');
  }
  const ownerPending = JSON.parse(JSON.stringify(await getMember(owner.id)));
  const ownerApproval = { action: 'approve_cooldown', member_id: owner.id, expected_pending: pendingScheduleSnapshot(ownerPending) };
  await expect(modRoute, 403, modSession, ownerApproval);
  await expect(modRoute, 403, modSession, { ...ownerApproval, member_id: mod.id });
  assert.equal((await expect(modRoute, 200, ownerSession, ownerApproval)).member.bedtime_local, '22:45');
  const ownerSchedule = JSON.parse(JSON.stringify(await getMember(owner.id)));
  assert.equal((await expect(modRoute, 200, ownerSession, {
    action: 'edit_schedule', member_id: owner.id, expected_updated_at: ownerSchedule.updated_at, bedtime_local: '22:55',
  })).member.bedtime_local, '22:55');
  await expect(inBed, 403, modSession, { memberId: mod.id, action: 'cancel', staff_action: true });
  await expect(inBed, 403, modSession, { memberId: owner.id, action: 'cancel', staff_action: true });
  const ownerBeforeSleep = JSON.parse(JSON.stringify(await getMember(owner.id)));
  await expect(inBed, 409, ownerSession, { memberId: owner.id, action: 'cancel', staff_action: true, expected_updated_at: ownerSchedule.updated_at });
  await expect(inBed, 200, ownerSession, {
    memberId: owner.id, action: 'cancel', staff_action: true, expected_updated_at: ownerBeforeSleep.updated_at,
    reason: 'Corrected my check-in',
  });
  assert.equal((await db.query(`SELECT count(*)::integer AS count FROM public.moderation_actions
    WHERE actor_id = $1 AND target_id = $1 AND action IN ('approve_cooldown', 'edit_schedule', 'cancel_checkin')`,
  [owner.id])).rows[0].count, 3);
  await expect(updateSchedule, 403, modSession, editSelf(member, '22:10'));
  await expect(updateSchedule, 401, null, editSelf(member, '22:10'));
  await expect(modRoute, 400, modSession, { ...edit, bedtime_local: '22:10' });

  const original = (await expect(updateSchedule, 200, memberSession, editSelf(member, '22:40'))).member;
  const approval = { action: 'approve_cooldown', member_id: member.id, expected_pending: pendingScheduleSnapshot(original) };
  await expect(modRoute, 400, modSession, { ...approval, expected_pending: null });
  await db.query("UPDATE public.members SET pending_bedtime_local = '22:20' WHERE id = $1", [member.id]);
  await expect(modRoute, 409, modSession, approval); // Even the same timestamp must match the reviewed fields.
  const reviewed = JSON.parse(JSON.stringify(await getMember(member.id)));
  const approveReviewed = { ...approval, expected_pending: pendingScheduleSnapshot(reviewed) };
  beforeRpc = () => db.query("UPDATE public.members SET role = 'moderator' WHERE id = $1", [member.id]);
  await expect(modRoute, 403, modSession, approveReviewed);
  await expect(modRoute, 200, ownerSession, approveReviewed);
  await expect(modRoute, 409, ownerSession, approveReviewed);
  const applied = await getMember(member.id);
  assert.equal(applied.bedtime_local, '22:20');
  assert.equal(applied.pending_effective_at, null);
  await db.query("UPDATE public.members SET role = 'member' WHERE id = $1", [member.id]);
  memberSession = await session(member);

  const legacyWeekly = { ...applied.weekly_schedule,
    tue: { bedtime: '21:45', wake_time: '08:00' },
    fri: { bedtime: '00:15', wake_time: '08:30' },
  };
  await db.query(`UPDATE public.members SET weekly_schedule = $2, weekend_bedtime_local = '00:15',
    pending_bedtime_local = '22:05', pending_weekly_schedule = NULL, pending_effective_at = date_trunc('second', clock_timestamp()) + interval '1 day'
    WHERE id = $1`, [member.id, legacyWeekly]);
  const legacy = await getMember(member.id);
  const approvedLegacy = await expect(modRoute, 200, modSession, {
    ...approval, expected_pending: pendingScheduleSnapshot(JSON.parse(JSON.stringify(legacy))),
  });
  assert.equal(approvedLegacy.member.weekly_schedule.tue.bedtime, '22:05');
  assert.equal(approvedLegacy.member.weekly_schedule.tue.wake_time, '08:00');
  assert.deepEqual(approvedLegacy.member.weekly_schedule.fri, legacyWeekly.fri);
  assert.equal(approvedLegacy.member.weekend_bedtime_local, '00:15');

  const scheduleEdit = { ...edit, action: 'edit_schedule', bedtime_local: '22:10' };
  const expected_updated_at = approvedLegacy.member.updated_at;
  await expect(modRoute, 400, modSession, scheduleEdit);
  await expect(modRoute, 400, modSession, { ...scheduleEdit, expected_updated_at, bedtime_local: '07:00' });
  await expect(modRoute, 200, modSession, { ...scheduleEdit, expected_updated_at });
  await expect(modRoute, 409, modSession, { ...scheduleEdit, expected_updated_at, bedtime_local: '21:20' });
  assert.equal((await getMember(member.id)).bedtime_local, '22:10');
  const changePeerAccess = async active => {
    const current = await getMember(peer.id);
    return expect(modRoute, 200, ownerSession, { action: 'set_member_active', member_id: peer.id,
      is_active: active, expected_active: current.is_active, expected_access_version: current.access_version });
  };
  await changePeerAccess(false);
  await expect(modRoute, 401, await session(peer), edit);
  await changePeerAccess(true);

  for (const [handler, body] of [
    [cancelPending, { member_id: peer.id }],
    [inBed, { memberId: peer.id, action: 'cancel' }],
    [wakeUp, { memberId: peer.id, mode: 'manual', wokeUpTime: '07:30' }],
    [metastrike, { member_id: peer.id }],
  ]) {
    await expect(handler, 401, null, { ...body, mod_passcode: retired }, { 'x-mod-passcode': retired });
    await expect(handler, 403, modSession, body);
  }
  await expect(cancelPending, 200, ownerSession, { member_id: peer.id, action: 'schedule' });
  const sleepTestNow = DateTime.fromISO('2026-11-24T23:40Z').toMillis();
  Settings.now = () => sleepTestNow;
  const staffSleep = async (handler, body, status = 200) => expect(handler, status, modSession, {
    memberId: member.id, expected_updated_at: (await getMember(member.id)).updated_at.toISOString(),
    reason: 'Checked the sleep record', ...body,
  });
  await staffSleep(inBed, { action: 'check_in', reason: '   ' }, 400);
  const checkIn = await staffSleep(inBed, { action: 'check_in' });
  assert.equal(checkIn.is_in_bed, true);
  const { rows: [sleep] } = await db.query('SELECT * FROM public.sleep_logs WHERE member_id = $1', [member.id]);
  for (const [handler, body] of [
    [inBed, { memberId: member.id, action: 'cancel' }],
    [wakeUp, { memberId: member.id, mode: 'button' }],
    [cancelPending, { member_id: member.id, action: 'in_bed' }],
  ]) {
    await expect(handler, 409, modSession, body);
    await expect(handler, 409, modSession, { ...body, expected_updated_at: '2026-11-01T00:00:00.000Z' });
  }
  assert.equal((await getMember(member.id)).last_notified_stage, 'IN_BED_EARLY');
  const wake = await staffSleep(wakeUp, { expectedInBedAt: sleep.in_bed_at.toISOString() });
  assert.equal(wake.isDurable, true);
  const staffCancelled = await staffSleep(inBed, { action: 'cancel' });
  assert.equal(staffCancelled.local_date, wake.sleep_log.cycle_date, JSON.stringify({
    checkIn: checkIn.local_date, wake: wake.sleep_log.cycle_date, cancelled: staffCancelled.local_date,
  }));
  assert.equal((await db.query('SELECT count(*)::int AS count FROM public.sleep_logs WHERE member_id = $1', [member.id])).rows[0].count, 0);
  // A receipt and history change without a members.updated_at change must still reject the stale entry.
  await staffSleep(inBed, { action: 'check_in' });
  beforeRpc = async () => {
    await db.query('DELETE FROM public.notification_logs WHERE member_id = $1', [member.id]);
    await db.query('DELETE FROM public.sleep_logs WHERE member_id = $1', [member.id]);
  };
  await staffSleep(wakeUp, {}, 409);
  assert.equal((await db.query('SELECT count(*)::int AS count FROM public.sleep_logs WHERE member_id = $1', [member.id])).rows[0].count, 0);

  const unguarded = await staffSleep(wakeUp, {});
  assert.equal(unguarded.sleep_log.in_bed_at, null);
  await expect(inBed, 200, memberSession, { memberId: member.id, action: 'cancel' });

  const queued = await expect(updateSchedule, 200, memberSession, editSelf(member, '22:35'));
  await staffSleep(inBed, { action: 'check_in' });
  // A failure in the final member update rolls back both receipt and history deletes.
  await db.exec(`ALTER TABLE public.members ADD CONSTRAINT test_cancel_rollback
    CHECK (id <> '${member.id}' OR last_notified_stage IS NOT NULL) NOT VALID`);
  await expect(inBed, 500, memberSession, { memberId: member.id, action: 'cancel' });
  assert.equal((await getMember(member.id)).last_notified_stage, 'IN_BED_EARLY');
  const countCycleRows = async table => (await db.query(
    `SELECT count(*)::int AS count FROM public.${table} WHERE member_id = $1`, [member.id])).rows[0].count;
  assert.equal(await countCycleRows('sleep_logs'), 1);
  assert.equal(await countCycleRows('notification_logs'), 1);
  await db.exec('ALTER TABLE public.members DROP CONSTRAINT test_cancel_rollback');

  await expect(inBed, 200, memberSession, { memberId: member.id, action: 'cancel' });
  assert.equal((await getMember(member.id)).pending_bedtime_local, queued.member.pending_bedtime_local);
  await staffSleep(inBed, { action: 'check_in' });
  const stalePending = { ...pendingScheduleSnapshot(queued.member), pending_bedtime_local: '00:55' };
  await expect(cancelPending, 409, memberSession, {
    member_id: member.id, action: 'in_bed', expected_pending: stalePending,
  });
  assert.equal(await countCycleRows('sleep_logs'), 1);
  const cancelledSleep = await expect(cancelPending, 200, memberSession, {
    member_id: member.id, action: 'in_bed', expected_pending: pendingScheduleSnapshot(queued.member),
  });
  assert.equal(cancelledSleep.member.pending_effective_at, null);
  assert.equal(cancelledSleep.is_in_bed, false);
  assert.equal(await countCycleRows('sleep_logs'), 0);
  assert.equal(await countCycleRows('notification_logs'), 0);

  const pass = await expect(metastrike, 200, modSession, { member_id: member.id, reason: 'Verified absence' });
  assert.equal(pass.log.record_type, 'metastrike');
  const clear = { action: 'clear_strike_log', member_id: member.id, sleep_cycle_date: pass.sleep_cycle_date,
    reason: 'Verified the pass reversal' };
  await expect(modRoute, 403, modSession, clear);
  await expect(modRoute, 200, ownerSession, clear);
  assert.equal((await db.query("SELECT count(*)::int AS count FROM public.nightly_strike_logs WHERE target_member_id = $1",
    [member.id])).rows[0].count, 0);
  const corrections = (await db.query("SELECT action, actor FROM public.strike_moderator_corrections WHERE member_id = $1 ORDER BY recorded_at",
    [member.id])).rows;
  assert.ok(corrections.some(row => row.action === 'moderator_pass' && row.actor === mod.id));
  assert.ok(corrections.some(row => row.action === 'clear_nightly' && row.actor === owner.id));
  await expect(modRoute, 403, modSession, { action: 'adjust_strikes', member_id: member.id, strike_delta: 1 });

  const review = async (token, memberId, status = 200, month = '2026-11') => {
    const url = origin + '/api/mod?' + new URLSearchParams({ view: 'strike_month', member_id: memberId, month });
    const response = await modRead(new Request(url, { headers: token ? { Cookie: 'zcatchers_session=' + token } : {} }));
    const data = await response.json();
    assert.equal(response.status, status, JSON.stringify(data));
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    return data;
  };
  const change = (cycleDate, overrides = {}) => ({
    action: 'add_strike', member_id: member.id, cycle_date: cycleDate,
    reason: ' Evidence reviewed ', request_id: randomUUID(), ...overrides,
  });
  const first = change('2026-11-05');
  const fixtureIds = [owner, mod, member, peer, candidate].map(row => row.id);
  for (const [token, allowed] of [
    [ownerSession, [owner, mod, member, peer, candidate]],
    [modSession, [owner, member, peer, candidate]],
  ]) {
    const { members } = await expect(modRead, 200, token);
    assert.deepEqual(members.filter(row => row.can_review_strikes && fixtureIds.includes(row.id)).map(row => row.id).sort(),
      allowed.map(row => row.id).sort());
  }
  await review('', member.id, 401);
  await review(memberSession, member.id, 403);
  await review(modSession, mod.id, 403);
  await expect(modRoute, 403, modSession, { ...first, member_id: mod.id });
  await expect(modRoute, 403, memberSession, first);
  await review(ownerSession, randomUUID(), 404);
  const liveCycle = (await db.query("SELECT (clock_timestamp() AT TIME ZONE 'UTC')::date::text AS cycle")).rows[0].cycle;
  const liveMonth = liveCycle.slice(0, 7);
  await db.query(`
    UPDATE public.members SET strikes_used = 1, strikes_count = 2, strike_cycle_month = $2,
      metastrikes_used = 1, metastrikes_count = 1 WHERE id = $1
  `, [member.id, liveMonth]);
  const inactiveReview = await review(modSession, member.id, 200, liveMonth);
  assert.equal(inactiveReview.open_count, null);
  assert.equal(inactiveReview.strikes_used, 0);
  assert.equal(inactiveReview.current_strikes_used, 2);

  const inactiveAdd = change(liveCycle);
  const inactiveAdded = await expect(modRoute, 200, modSession, inactiveAdd);
  assert.equal(inactiveAdded.strikes_used, 1);
  assert.equal(inactiveAdded.current_strikes_used, 3);
  assert.equal(inactiveAdded.open_count, null);
  assert.deepEqual(await expect(modRoute, 200, modSession, inactiveAdd), inactiveAdded);
  const inactiveRemove = change(liveCycle, { action: 'remove_strike', source_id: inactiveAdded.correction_id });
  const inactiveRemoved = await expect(modRoute, 200, ownerSession, inactiveRemove);
  assert.equal(inactiveRemoved.strikes_used, 0);
  assert.equal(inactiveRemoved.current_strikes_used, 2);
  assert.deepEqual(await expect(modRoute, 200, ownerSession, inactiveRemove), inactiveRemoved);
  const inactiveMember = await getMember(member.id);
  assert.equal(inactiveMember.strikes_used, 2);
  assert.equal(inactiveMember.strikes_count, 2);
  assert.equal(inactiveMember.metastrikes_used, 1);
  assert.equal(inactiveMember.metastrikes_count, 1);

  const { rows: [{ id: inactiveNightly }] } = await db.query(`
    INSERT INTO public.nightly_strike_logs(target_member_id, sleep_cycle_date, record_type, reason)
    VALUES ($1, $2, 'strike', 'Legacy nightly evidence') RETURNING id
  `, [member.id, liveCycle]);
  assert.equal((await expect(modRoute, 200, modSession, change(liveCycle, {
    action: 'remove_strike', source_id: inactiveNightly,
  }))).current_strikes_used, 1);
  const { rows: [{ result: retryNightly }] } = await db.query(`
    SELECT public.apply_nightly_strike($1, $2, $3, NULL, 'strike', 'Missed check-in', now(),
      ($3 || '-01')::date::timestamptz, NULL::timestamptz, NULL::timestamptz, NULL::text, NULL::integer) AS result
  `, [member.id, liveCycle, liveMonth]);
  assert.equal(retryNightly.reason, 'moderator_cleared');
  assert.equal((await db.query('SELECT count(*)::int AS count FROM public.punishments')).rows[0].count, 0);
  assert.equal((await db.query('SELECT activated_at FROM public.punishment_rollout')).rows[0].activated_at, null);
  assert.equal((await expect(memberPunishments, 503, memberSession)).code, 'PUNISHMENT_ROLLOUT_CLOSED');
  await db.query('UPDATE public.members SET metastrikes_used = 0, metastrikes_count = 0 WHERE id = $1', [member.id]);

  // Freeze the disposable PostgreSQL clock at a month boundary where an effective
  // pending timezone and the stored timezone disagree on the date.
  const realDateNow = Date.now;
  Date.now = () => Date.parse('2026-12-01T00:30:00Z');
  try {
    const { rows: [rolloverMember] } = await db.query(`
      INSERT INTO public.members (discord_username, journal_url, bedtime_local, timezone, pending_timezone,
        pending_effective_at, strike_cycle_month, strikes_used, strikes_count, metastrikes_used, metastrikes_count)
      VALUES ('Rollover fixture', 'https://discord.com/channels/1/2', '23:00', 'America/Los_Angeles', 'UTC',
        '2026-12-01T00:45:00Z', '2026-11', 2, 2, 3, 3) RETURNING id`);
    const target = [owner.id, owner.discord_id, rolloverMember.id];
    const selectedMonth = async () => (await db.query(`
      SELECT public.read_moderation_strike_month($1, $2, $3, NULL) AS result`, target)).rows[0].result;
    const correct = async (cycle, source = null, requestId = randomUUID()) => (await db.query(`
      SELECT public.moderate_dated_strike($1, $2, $3, $4, $5, $6, 'Rollover test', $7) AS result`,
    [...target, source ? 'remove_strike' : 'add_strike', cycle, source, requestId])).rows[0].result;
    assert.equal((await selectedMonth()).latest_cycle_date, '2026-11-30');
    await assert.rejects(correct('2026-12-01'), { code: 'PT400' });
    await db.query("UPDATE public.members SET pending_effective_at = '2026-12-01T00:15:00Z' WHERE id = $1", [rolloverMember.id]);
    assert.equal((await selectedMonth()).latest_cycle_date, '2026-12-01');
    const rolloverRequest = randomUUID();
    const rolled = await correct('2026-12-01', null, rolloverRequest);
    assert.equal(rolled.current_strikes_used, 1);
    assert.equal(rolled.month, '2026-12');
    const afterRollover = await getMember(rolloverMember.id);
    assert.deepEqual([afterRollover.strike_cycle_month, afterRollover.metastrikes_used, afterRollover.metastrikes_count],
      ['2026-12', 0, 0]);

    await correct('2026-12-01');
    await correct('2026-12-01');
    assert.equal((await correct('2026-12-01')).current_strikes_used, 4);
    const adjust = (strikes, passes) => db.query(`
      SELECT public.adjust_member_strikes($1, $2, $3, false, $4, 'Rollover test') AS result`,
    [rolloverMember.id, strikes, passes, owner.id]);
    assert.deepEqual((await adjust(null, 2)).rows[0].result, { month: '2026-12', strikesUsed: 4, metastrikesUsed: 2 });
    await assert.rejects(adjust(null, 4), { code: 'PT400' });
    await assert.rejects(adjust(5, null), { code: 'PT400' });
    await adjust(1, null);

    const { rows: [{ result: written }] } = await db.query(`
      SELECT public.apply_legacy_nightly_strike($1, '2026-11-30', '2026-12', NULL, 'strike', 'Missed check-in',
        '2026-12-01T00:05:00Z', '2026-12-01T00:00:00Z') AS result`, [rolloverMember.id]);
    const { rows: [charge] } = await db.query(`SELECT legacy_strike_charge_month::text AS month
      FROM public.nightly_strike_logs WHERE id = $1`, [written.log.id]);
    assert.equal(charge.month, '2026-12-01');
    assert.equal('legacy_strike_charge_month' in activeStrikeLog(written.log), false);
    const { rows: [{ id: earlier }, { id: olderWriter }, { id: backfilled }] } = await db.query(`
      INSERT INTO public.nightly_strike_logs(target_member_id, sleep_cycle_date, record_type, reason, updated_at)
      VALUES ($1, '2026-11-28', 'strike', 'November charge', '2026-11-29T00:05:00Z'),
        ($1, '2026-11-29', 'strike', 'December charge from an older writer', '2026-12-01T00:20:00Z'),
        ($1, '2026-11-27', 'strike', 'Backfilled charge', '2026-12-01T00:10:00Z')
      RETURNING id`, [rolloverMember.id]);
    // The history backfill had the timestamp but could not establish an issuance timezone.
    await db.query('UPDATE public.nightly_strike_history SET issuance_timezone = NULL WHERE source_id = $1', [backfilled]);
    // Simulate the older writer's December charge already in the legacy balance.
    await adjust(3, null);
    assert.equal((await correct('2026-11-28', earlier)).current_strikes_used, 3);
    assert.equal((await correct('2026-11-29', olderWriter)).current_strikes_used, 2);
    const backfillRequest = randomUUID();
    const unknown = await correct('2026-11-27', backfilled, backfillRequest);
    assert.equal(unknown.balance_reconciliation_required, true);
    assert.equal(unknown.current_strikes_used, 2);
    assert.deepEqual(await correct('2026-11-27', backfilled, backfillRequest), unknown);
    const { rows: [{ details }] } = await db.query(`SELECT details FROM public.strike_moderator_corrections
      WHERE id = $1`, [unknown.correction_id]);
    assert.equal(details.balance_reconciliation_required, true);

    await db.query(`UPDATE public.members SET timezone = 'UTC', pending_timezone = 'America/Los_Angeles'
      WHERE id = $1`, [rolloverMember.id]);
    assert.equal((await selectedMonth()).latest_cycle_date, '2026-11-30');
    const replay = await correct('2026-12-01', null, rolloverRequest);
    assert.equal(replay.correction_id, rolled.correction_id);
    assert.equal(replay.month, '2026-11');
    assert.equal((await getMember(rolloverMember.id)).strikes_used, 2);
    await assert.rejects(correct('2026-12-01'), { code: 'PT400' });
    await assert.rejects(correct('2026-12-02', null, rolloverRequest), { code: 'PT409' });

    const removalId = randomUUID();
    const removal = await correct('2026-11-30', written.log.id, removalId);
    assert.equal(removal.month, '2026-11');
    assert.equal(removal.current_month, '2026-11');
    assert.equal(removal.balance_reconciliation_required, false);
    const storedBalance = await getMember(rolloverMember.id);
    assert.deepEqual([storedBalance.strike_cycle_month, storedBalance.strikes_used, storedBalance.strikes_count], ['2026-12', 1, 1]);
    assert.deepEqual(await correct('2026-11-30', written.log.id, removalId), removal);
    assert.equal((await getMember(rolloverMember.id)).strikes_used, 1);
    const { rows: [history] } = await db.query(`SELECT cycle_date::text, change_type
      FROM public.nightly_strike_history WHERE source_id = $1`, [written.log.id]);
    assert.deepEqual(history, { cycle_date: '2026-11-30', change_type: 'removed' });
  } finally {
    Date.now = realDateNow;
  }

  await db.exec(`UPDATE public.punishment_rollout SET activated_at = clock_timestamp(), screens_visible = true;
    INSERT INTO public.nightly_strike_logs (target_member_id, sleep_cycle_date, record_type, reason, replacement_until)
      VALUES ('${member.id}', '2026-11-03', 'strike', 'Missed check-in', '2026-11-04T00:00:00Z'),
             ('${member.id}', '2026-11-04', 'strike', 'Missed check-in', '2026-11-05T00:00:00Z');`);
  const initial = await review(modSession, member.id);
  assert.equal(initial.open_count, 0);
  assert.equal(initial.strikes_used, 2);
  assert.equal(initial.verified_strikes[0].source_type, 'nightly');
  assert.equal(initial.verified_strikes[0].reason, 'Missed check-in');
  for (const [token, target] of [[ownerSession, owner], [modSession, owner], [modSession, peer], [ownerSession, mod]]) {
    assert.equal((await review(token, target.id)).strikes_used, 0);
    const staffAdd = await expect(modRoute, 200, token, change('2026-11-05', { member_id: target.id }));
    assert.equal(staffAdd.strikes_used, 1);
    assert.equal(staffAdd.open_count, 0);
    const staffRemove = change('2026-11-05', {
      member_id: target.id, action: 'remove_strike', source_id: staffAdd.correction_id,
    });
    if (target.role === 'moderator') await expect(modRoute, 403, await session(target), staffRemove);
    const staffRemoved = await expect(modRoute, 200, token, staffRemove);
    assert.equal(staffRemoved.strikes_used, 0);
    assert.equal(staffRemoved.open_count, 0);
  }
  await review(modSession, member.id, 400, '2026-13');
  await expect(modRoute, 400, modSession, { ...first, cycle_date: '2026-11-31' });
  await expect(modRoute, 400, modSession, { ...first, reason: ' '.repeat(3) });
  await expect(modRoute, 400, modSession, { ...first, request_id: 'unstable' });
  await expect(modRoute, 400, modSession, { ...first, action: 'remove_strike' });
  await expect(modRoute, 403, modSession, first, { Origin: 'https://other.invalid' });
  // The actor must still be staff when the RPC runs, even if the route verified the session.
  beforeRpc = () => db.query("UPDATE public.members SET role = 'member' WHERE id = $1", [mod.id]);
  await expect(modRoute, 403, modSession, first);
  await db.query("UPDATE public.members SET role = 'moderator' WHERE id = $1", [mod.id]);
  modSession = await session(mod);
  await db.exec('UPDATE public.punishment_rollout SET screens_visible = false');
  const addedWhileHidden = await expect(modRoute, 200, modSession, first);
  assert.equal(addedWhileHidden.open_count, null);
  assert.equal(addedWhileHidden.strikes_used, 3);
  assert.equal((await expect(memberPunishments, 503, memberSession)).code, 'PUNISHMENT_ROLLOUT_CLOSED');
  await db.exec('UPDATE public.punishment_rollout SET screens_visible = true');
  const added = await expect(modRoute, 200, modSession, first);
  assert.equal(added.correction_id, addedWhileHidden.correction_id);
  assert.equal(added.open_count, 1);
  assert.equal(added.strikes_used, 3);
  assert.deepEqual(await expect(modRoute, 200, modSession, first), added);
  await expect(modRoute, 409, modSession, { ...first, reason: 'Changed evidence' });
  await expect(modRoute, 409, ownerSession, { ...first, member_id: candidate.id });
  await expect(modRoute, 409, ownerSession, { action: 'adjust_strikes', member_id: member.id, strike_delta: -1 });
  await expect(modRoute, 409, ownerSession, { ...clear, sleep_cycle_date: '2026-11-04' });
  assert.equal((await expect(modRoute, 200, ownerSession, {
    action: 'adjust_passes', member_id: member.id, metastrike_delta: 1, reason: 'Reviewed the pass balance',
  })).metastrikes_used, 1);

  const { rows: [task] } = await db.query('SELECT id, status FROM public.punishments WHERE member_id = $1', [member.id]);
  const [nightly] = initial.verified_strikes;
  const remove = change(nightly.cycle_date, { action: 'remove_strike', source_id: nightly.source_id });
  await expect(modRoute, 400, modSession, { ...remove, cycle_date: '2026-11-07' });
  const removed = await expect(modRoute, 200, modSession, remove);
  assert.equal(removed.open_count, 0);
  assert.equal(removed.strikes_used, 2);
  assert.deepEqual(await expect(modRoute, 200, modSession, remove), removed);
  assert.equal((await db.query('SELECT status FROM public.punishments WHERE id = $1', [task.id])).rows[0].status, 'canceled');
  const { rows: [removalAudit] } = await db.query(
    'SELECT action, source_id, actor, reason, details FROM public.strike_moderator_corrections WHERE id = $1', [removed.correction_id]);
  assert.equal(removalAudit.action, 'clear_nightly');
  assert.equal(removalAudit.details.id, nightly.source_id);
  assert.equal(removalAudit.source_id, nightly.source_id);
  assert.equal(removalAudit.actor, mod.id);
  assert.equal(removalAudit.reason, 'Evidence reviewed');

  assert.equal((await expect(modRoute, 200, modSession, change(nightly.cycle_date))).open_count, 1);
  assert.deepEqual((await db.query('SELECT id FROM public.punishments WHERE member_id = $1', [member.id])).rows, [{ id: task.id }]);
  await db.query("SELECT public.manage_punishment_task($1, 'assign', $2, 'Read for 15 minutes', NULL)", [task.id, mod.id]);
  await db.query("SELECT public.manage_punishment_task($1, 'complete', $2, NULL, NULL)", [task.id, mod.id]);

  const final = await expect(modRoute, 200, modSession, change(first.cycle_date, {
    action: 'remove_strike', source_id: added.correction_id,
  }));
  assert.equal(final.strikes_used, 2);
  assert.equal(final.open_count, 0);
  const mySleep = await expect(memberPunishments, 200, memberSession);
  assert.equal(mySleep.history[0].id, task.id);
  assert.equal(mySleep.history[0].status, 'completed');
  assert.equal(mySleep.metastrikes_used, 1);
  assert.equal(mySleep.strikes_used, mySleep.month === '2026-11' ? 2 : 0);

  beforeRpc = () => db.query("UPDATE public.members SET role = 'member' WHERE id = $1", [mod.id]);
  await expect(modRoute, 403, modSession, edit);
  await expect(modRoute, 401, modSession, edit);
  assert.equal((await expect(authMe, 200, modSession)).authenticated, false);

  const candidateSession = await session(candidate);
  const reviewedAccess = async () => (await db.query(
    'SELECT discord_id AS expected_discord_id, access_version AS expected_access_version FROM public.members WHERE id = $1',
    [candidate.id],
  )).rows[0];
  const promote = { action: 'set_moderator', member_id: candidate.id, expected_role: 'member', new_role: 'moderator',
    ...await reviewedAccess() };
  const revoke = { ...promote, expected_role: 'moderator', new_role: 'member' };
  const pending = (await expect(updateSchedule, 200, memberSession, editSelf(member, '22:15'))).member;
  const approve = { ...approval, expected_pending: pendingScheduleSnapshot(pending) };
  await expect(modRoute, 403, candidateSession, approve);
  assert.equal((await expect(modRoute, 200, ownerSession, promote)).role, 'moderator');
  await expect(modRoute, 409, ownerSession, promote);
  assert.equal((await expect(authMe, 200, candidateSession)).authenticated, false);
  const promotedSession = await session(candidate);
  assert.equal((await expect(authMe, 200, promotedSession)).member.role, 'moderator');
  assert.equal((await expect(modRoute, 200, promotedSession, approve)).member.bedtime_local, '22:15');
  assert.equal((await expect(modRoute, 200, ownerSession, { ...revoke, ...await reviewedAccess() })).role, 'member');
  await expect(modRoute, 401, promotedSession, approve);
  assert.equal((await expect(authMe, 200, candidateSession)).authenticated, false);

  const { rows: audit } = await db.query('SELECT actor_id, target_id, action FROM public.moderation_actions ORDER BY id');
  assert.deepEqual(audit.filter(row => row.target_id === member.id), [
    { actor_id: owner.id, target_id: member.id, action: 'approve_cooldown' },
    { actor_id: mod.id, target_id: member.id, action: 'approve_cooldown' },
    { actor_id: mod.id, target_id: member.id, action: 'edit_schedule' },
    { actor_id: mod.id, target_id: member.id, action: 'check_in' },
    { actor_id: mod.id, target_id: member.id, action: 'log_wake' },
    { actor_id: mod.id, target_id: member.id, action: 'cancel_checkin' },
    { actor_id: mod.id, target_id: member.id, action: 'check_in' },
    { actor_id: mod.id, target_id: member.id, action: 'log_wake' },
    { actor_id: mod.id, target_id: member.id, action: 'check_in' },
    { actor_id: mod.id, target_id: member.id, action: 'check_in' },
    { actor_id: owner.id, target_id: member.id, action: 'clear_metastrike' },
    { actor_id: owner.id, target_id: member.id, action: 'adjust_passes' },
    { actor_id: candidate.id, target_id: member.id, action: 'approve_cooldown' },
  ]);
  const sleepAudit = (await db.query(`SELECT actor_discord_id, reason, details FROM public.moderation_actions
    WHERE target_id = $1 AND action = 'check_in' ORDER BY id LIMIT 1`, [member.id])).rows[0];
  assert.equal(sleepAudit.actor_discord_id, mod.discord_id);
  assert.equal(sleepAudit.reason, 'Checked the sleep record');
  assert.equal(sleepAudit.details.before.checked_in_at, null);
  assert.ok(sleepAudit.details.after.checked_in_at);
  const due = JSON.parse(JSON.stringify((await db.query(`UPDATE public.members
    SET pending_bedtime_local = '01:20', pending_timezone = 'Asia/Kolkata',
        pending_effective_at = clock_timestamp() - interval '1 minute'
    WHERE id = $1 RETURNING *`, [member.id])).rows[0]));
  const dueSnapshot = pendingScheduleSnapshot(due);
  const promoteDue = async (revision, expected) => (await db.query(
    'SELECT public.promote_due_schedule($1,$2,$3,clock_timestamp()) AS result', [member.id, revision, expected],
  )).rows[0].result;
  await db.query("UPDATE public.members SET pending_bedtime_local = '01:30' WHERE id = $1", [member.id]);
  assert.equal(await promoteDue(due.strike_schedule_revision, dueSnapshot), null);
  const replacement = JSON.parse(JSON.stringify(await getMember(member.id)));
  const persisted = await promoteDue(replacement.strike_schedule_revision, pendingScheduleSnapshot(replacement));
  assert.equal(persisted.bedtime_local, '01:30');
  assert.equal(persisted.timezone, 'Asia/Kolkata');
  assert.equal(persisted.pending_effective_at, null);
  assert.equal(persisted.strike_schedule_revision, replacement.strike_schedule_revision + 1);
  assert.equal(await promoteDue(replacement.strike_schedule_revision, pendingScheduleSnapshot(replacement)), null);

  Settings.now = realNow;
  const storedCycle = DateTime.utc().toISODate();
  const storedTime = DateTime.utc().minus({ hours: 1 }).toISO();
  const { rows: [overdue] } = await db.query(`UPDATE public.members SET pending_bedtime_local = '22:30',
    pending_effective_at = clock_timestamp() - interval '1 minute',
    last_notified_stage = 'IN_BED_EARLY', last_notified_cycle_date = $2
    WHERE id = $1 RETURNING *`, [member.id, storedCycle]);
  await db.query(`INSERT INTO public.sleep_logs(member_id, cycle_date, in_bed_at) VALUES ($1,$2,$3)`, [member.id, storedCycle, storedTime]);
  const overdueSnapshot = pendingScheduleSnapshot(JSON.parse(JSON.stringify(overdue)));
  const undo = { member_id: member.id, action: 'in_bed', expected_pending: overdueSnapshot };
  const obsoleteClient = await expect(cancelPending, 409, memberSession, { member_id: member.id, action: 'in_bed' });
  assert.match(obsoleteClient.error, /Reload the page/);
  await expect(cancelPending, 409, memberSession, { ...undo, action: 'schedule' });
  await expect(cancelPending, 409, memberSession, { ...undo, expected_pending: { ...overdueSnapshot, pending_bedtime_local: '22:31' } });
  assert.equal(await countCycleRows('sleep_logs'), 1);
  assert.equal((await expect(cancelPending, 200, memberSession, undo)).message, 'Check-in cancelled.');
  assert.equal(await countCycleRows('sleep_logs'), 0);
  assert.equal((await getMember(member.id)).pending_bedtime_local, '22:30');

  // A valid new request applies the due schedule and queues the new one for 48 hours.
  beforeRpc = () => db.query("UPDATE public.members SET pending_bedtime_local = '22:35' WHERE id = $1", [member.id]);
  await expect(updateSchedule, 409, memberSession, editSelf(member, '21:40'));
  assert.equal((await getMember(member.id)).pending_bedtime_local, '22:35');
  const beforeNewRequest = DateTime.utc();
  const nextSchedule = await expect(updateSchedule, 200, memberSession, editSelf(member, '21:40'));
  assert.equal(nextSchedule.member.bedtime_local, '22:35');
  assert.equal(nextSchedule.member.pending_bedtime_local, '21:40');
  assert.equal(nextSchedule.cooldown_applied, true);
  assert.ok(DateTime.fromISO(nextSchedule.pending_effective_at) >= beforeNewRequest.plus({ hours: 48 }));
  assert.ok(DateTime.fromISO(nextSchedule.pending_effective_at) <= DateTime.utc().plus({ hours: 48, seconds: 1 }));
  await db.exec('SET ROLE anon');
  await assert.rejects(db.query("SELECT public.read_moderation_strike_month($1,$2,$3,'2026-11-01')",
    [owner.id, owner.discord_id, member.id]), { code: '42501' });
  await assert.rejects(db.query("SELECT public.moderate_roster_member($1,$2,$3,'cancel_cooldown')",
    [owner.id, owner.discord_id, member.id]), { code: '42501' });

} finally {
  Settings.now = realNow;
  await db.close();
}
console.log('Live staff roles, cooldown approval races, transactional corrections and staff audit passed.');
