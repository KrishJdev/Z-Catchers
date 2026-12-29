import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { DateTime } from 'luxon';
import { Settings } from '../src/lib/sleepEngine.ts';
import { NextResponse } from 'next/server';
import {
  createClaimToken, getRequestSession, getSessionSecret, hashPin, sanitizeMember,
  startDiscordSession, verifyClaimToken, verifyModeratorSession, verifyPin,
} from '../src/lib/auth.ts';
import { setInMemoryMember, setInMemorySleepLog, supabaseAdmin } from '../src/lib/db.ts';
import { GET as authMe } from '../src/app/api/auth/me/route.ts';
import { GET as claimDetails, POST as claimProfile } from '../src/app/api/auth/claim-profile/route.ts';
import { GET as getAssist, POST as postAssist } from '../src/app/api/members/nag-assist/route.ts';
import { GET as getRoster } from '../src/app/api/members/route.ts';
import { verifyCommunityGuild } from '../src/lib/communityAdmission.ts';
import { POST as logout } from '../src/app/api/auth/logout/route.ts';
import { POST as moderate } from '../src/app/api/mod/route.ts';
import { POST as webhook } from '../src/app/api/mod/webhook/route.ts';
import { GET as oldLoginPage, POST as oldLogin } from '../src/app/api/auth/login/route.ts';
import { GET as oldRegisterPage, POST as oldRegister } from '../src/app/api/auth/register/route.ts';

const db = new PGlite();
const migration = readFileSync('supabase/migrations/20261210_privilege_sessions_and_activation.sql', 'utf8');
const phaseThree = readFileSync('supabase/migrations/20261211_privilege_privacy_and_admission.sql', 'utf8');
const phaseFour = readFileSync('supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql', 'utf8');
const schema = readFileSync('supabase/schema.sql', 'utf8').replace('CREATE EXTENSION IF NOT EXISTS "pgcrypto";', '');
assert.ok(schema.includes(migration));
assert.ok(schema.includes(phaseThree));
assert.ok(schema.includes(phaseFour));
await db.exec(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
`);
await db.exec(schema.slice(0, schema.indexOf(migration)));
const { rows: [owner, mod, peer, member, blocked, candidate] } = await db.query(`
  INSERT INTO public.members (discord_username, discord_id, journal_url, bedtime_local, timezone, role, is_active)
  VALUES ('Owner', '1001', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'owner', true),
    ('Staff', '1002', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'moderator', true),
    ('Peer', '1003', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'moderator', true),
    ('Member', '1004', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'member', true),
    ('Blocked', '1005', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'member', false),
    ('Candidate', '1006', 'https://discord.com/channels/1/2', '23:00', 'UTC', 'member', true)
  RETURNING *
`);
await db.exec(migration);
await db.exec('GRANT SELECT, INSERT, UPDATE ON public.members TO service_role');
await db.exec(phaseThree);
await db.exec(phaseFour);
const rolling = readFileSync('supabase/migrations/20261226000100_rolling_sessions.sql', 'utf8');
assert.ok(schema.includes(rolling));
await db.exec(rolling);
await db.exec('SET ROLE service_role');
await assert.rejects(() => db.query(`INSERT INTO public.members (discord_username, discord_id, journal_url, bedtime_local, timezone)
  VALUES ('Legacy Enrollment', '2229', 'https://discord.com/channels/1/2', '23:00', 'UTC')`), { code: '42501' });
assert.equal((await db.query("SELECT has_table_privilege('public.members', 'UPDATE') AS allowed")).rows[0].allowed, true);
await assert.rejects(() => db.query("SELECT public.create_admitted_profile('2229', false, '{}'::jsonb)"), { code: 'PT403' });
await db.exec('RESET ROLE');

const dbRpc = async (name, args) => {
  const keys = Object.keys(args);
  try {
    const { rows: [{ result }] } = await db.query(
      'SELECT public.' + name + '(' + keys.map((key, index) => key + ' => $' + (index + 1)).join(', ') + ') AS result',
      keys.map(key => args[key]));
    return { data: result, error: null };
  } catch (error) {
    return { data: null, error };
  }
};
let beforeActiveWrite;
let failRevocation = false;
supabaseAdmin.rpc = async (name, args) => {
  if (name === 'revoke_member_session' && failRevocation) return { data: null, error: { code: '57014' } };
  if (name === 'set_member_active' && beforeActiveWrite) {
    const action = beforeActiveWrite;
    beforeActiveWrite = null;
    await action();
  }
  return dbRpc(name, args);
};
const profile = async id => (await db.query('SELECT * FROM public.members WHERE id = $1', [id])).rows[0];
supabaseAdmin.from = table => {
  const values = {};
  return {
    select() { return this; },
    eq(key, value) { values[key] = value; return this; },
    async maybeSingle() {
      assert.equal(table, 'members');
      const row = values.id ? await profile(values.id) : (await db.query(
        'SELECT * FROM public.members WHERE discord_id = $1', [values.discord_id])).rows[0];
      const matches = row && Object.entries(values).every(([field, value]) => row[field] === value);
      return { data: matches ? row : null, error: null };
    },
    in() { return this; },
    like() { return this; },
    gte() { return this; },
    not() { return this; },
    order() { return this; },
    limit() { return this; },
    async then(resolve, reject) {
      if (table === 'sleep_logs' || values.notification_type) return resolve({ data: [], error: null });
      assert.equal(table, 'notification_logs');
      if (!values.member_id) return resolve({ data: [], error: null });
      return db.query(`SELECT count(*)::int AS count FROM public.notification_logs
        WHERE member_id = $1 AND local_date = $2 AND notification_type LIKE 'NAG_ASSIST:%'`,
      [values.member_id, values.local_date]).then(result => resolve({ count: result.rows[0].count, error: null }), reject);
    },
  };
};

const origin = 'https://session.test';
const request = (path, cookie, body, headers = {}) => new Request(origin + path, {
  method: body === undefined ? 'GET' : 'POST',
  headers: { ...cookie && { Cookie: cookie }, Origin: origin, 'Content-Type': 'application/json', ...headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});
const digest = cookie => createHash('sha256').update(cookie.split('=')[1]).digest('hex');
async function signIn(row) {
  const response = NextResponse.json({ success: true });
  await startDiscordSession(response, await profile(row.id));
  const setCookie = response.headers.get('set-cookie');
  assert.match(setCookie, /^zcatchers_session=s2_[\w-]{43};/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=lax/i);
  assert.match(setCookie, /Secure/i);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await response.json(), { success: true });
  return setCookie.split(';')[0];
}
const expect = async (response, status) => {
  const res = await response;
  const result = await res.json();
  assert.equal(res.status, status, JSON.stringify(result));
  return result;
};
const action = (actorCookie, body) => moderate(request('/api/mod', actorCookie, body));
async function activation(row, isActive) {
  const reviewed = await profile(row.id);
  return { action: 'set_member_active', member_id: row.id, is_active: isActive,
    expected_active: reviewed.is_active, expected_access_version: reviewed.access_version };
}

try {
  process.env.NODE_ENV = 'production';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'unrelated-db-fixture-secret';
  assert.throws(getSessionSecret, /SESSION_SECRET or DISCORD_CLIENT_SECRET/);
  const claim = { discordId: '2222', discordUsername: 'Onboarding Fox', avatarUrl: null, isModerator: false };
  process.env.SESSION_SECRET = 'onboarding-fixture-secret';
  const proof = createClaimToken(claim);
  assert.equal(verifyClaimToken(proof).discordId, claim.discordId);
  assert.equal(verifyClaimToken(createClaimToken(claim, -1)), null);
  assert.equal(verifyClaimToken(proof + 'x'), null);
  process.env.PIN_SALT = 'legacy-pin-test-salt';
  assert.equal(verifyPin('1234', hashPin('1234')), true);
  assert.equal(verifyPin('1235', hashPin('1234')), false);
  assert.equal(sanitizeMember({ ...await profile(mod.id), is_moderator: false }).is_moderator, true);
  assert.equal(sanitizeMember({ ...await profile(member.id), is_moderator: true }).is_moderator, false);
  assert.equal(sanitizeMember(await profile(mod.id)).access_version, undefined);

  const ownerCookie = await signIn(owner);
  const modCookie = await signIn(mod);
  const anotherModDevice = await signIn(mod);
  const peerCookie = await signIn(peer);
  const memberCookie = await signIn(member);
  const candidateCookie = await signIn(candidate);
  for (const account of [member, mod, owner]) {
    const cookie = await signIn(account);
    const elapse = (days) => db.query(`UPDATE public.member_sessions SET
      signed_in_at = signed_in_at - make_interval(days => $2),
      idle_expires_at = idle_expires_at - make_interval(days => $2),
      expires_at = expires_at - make_interval(days => $2)
      WHERE token_digest = $1`, [digest(cookie), days]);
    const state = async () => (await db.query(
      'SELECT * FROM public.member_sessions WHERE token_digest = $1', [digest(cookie)])).rows[0];
    for (const days of [29, 29]) {
      await elapse(days);
      const before = await state();
      const res = await authMe(request('/api/auth/me', cookie));
      assert.equal((await res.json()).member.id, account.id);
      const after = await state();
      assert.deepEqual(after.signed_in_at, before.signed_in_at);
      assert.deepEqual(after.idle_expires_at, after.expires_at);
      assert.ok(Math.abs(after.expires_at.getTime() - Date.now() - 30 * 86400000) < 10000);
      const header = res.headers.get('set-cookie');
      assert.ok(header.startsWith(cookie + ';'));
      assert.ok(header.includes('Expires=' + after.expires_at.toUTCString()));
      assert.match(header, /HttpOnly/);
      assert.match(header, /Secure/);
    }
    await elapse(30);
    const expired = await authMe(request('/api/auth/me', cookie));
    assert.equal((await expired.json()).authenticated, false);
    assert.equal(expired.headers.get('set-cookie'), null);
  }

  const stored = (await db.query(`SELECT token_digest,
    round(extract(epoch FROM (idle_expires_at - signed_in_at))) AS idle,
    round(extract(epoch FROM (expires_at - signed_in_at))) AS absolute
    FROM public.member_sessions WHERE token_digest = $1`, [digest(modCookie)])).rows[0];
  assert.equal(stored.token_digest, digest(modCookie));
  assert.equal(Number(stored.idle), 30 * 86400);
  assert.equal(Number(stored.absolute), 30 * 86400);

  const signedLegacyPayload = Buffer.from(JSON.stringify({ memberId: owner.id, discordId: owner.discord_id,
    exp: Date.now() + 60_000 })).toString('base64url');
  const signedLegacy = signedLegacyPayload + '.' + createHmac('sha256', process.env.SESSION_SECRET)
    .update(signedLegacyPayload).digest('base64url');
  assert.equal(verifyClaimToken(signedLegacy), null);
  assert.equal(await getRequestSession(request('/api/auth/me', 'zcatchers_session=' + signedLegacy)), null);
  assert.equal(await getRequestSession(request('/api/auth/me', null, undefined, {
    Authorization: 'Bearer ' + modCookie.split('=')[1],
  })), null);
  assert.equal(await getRequestSession(request('/api/auth/me', 'other_' + modCookie)), null);
  assert.equal(await getRequestSession(request('/api/auth/me', modCookie + '; ' + ownerCookie)), null);
  assert.equal((await expect(authMe(request('/api/auth/me', modCookie)), 200)).member.id, mod.id);
  assert.equal((await expect(authMe(request('/api/auth/me', modCookie)), 200)).token, undefined);

  const setTime = (cookie, assignment) => db.query(
    'UPDATE public.member_sessions SET ' + assignment + ' WHERE token_digest = $1', [digest(cookie)]);
  await setTime(anotherModDevice, "idle_expires_at = now() - interval '1 second'");
  assert.equal(await getRequestSession(request('/api/auth/me', anotherModDevice)), null);
  const absoluteCookie = await signIn(mod);
  await setTime(absoluteCookie, "expires_at = now() - interval '1 second'");
  assert.equal(await getRequestSession(request('/api/auth/me', absoluteCookie)), null);
  const passiveCookie = await signIn(mod);
  await setTime(passiveCookie, "idle_expires_at = now() + interval '1 hour'");
  const idleAt = async () => (await db.query('SELECT idle_expires_at FROM public.member_sessions WHERE token_digest = $1',
    [digest(passiveCookie)])).rows[0].idle_expires_at.toISOString();
  const beforePoll = await idleAt();
  assert.ok(await getRequestSession(request('/api/members', passiveCookie)));
  assert.equal(await idleAt(), beforePoll);
  assert.ok(await getRequestSession(request('/api/auth/me', passiveCookie)));
  assert.ok(await idleAt() > beforePoll);

  await expect(logout(request('/api/auth/logout', modCookie, {}, { 'Sec-Fetch-Site': 'cross-site' })), 403);
  assert.ok((await verifyModeratorSession(request('/api/mod', modCookie))).authorized);
  failRevocation = true;
  const deferredLogout = await logout(request('/api/auth/logout', modCookie, {}));
  assert.equal(deferredLogout.status, 503);
  assert.equal(deferredLogout.headers.get('set-cookie'), null);
  assert.ok(await getRequestSession(request('/api/auth/me', modCookie)));
  failRevocation = false;
  const loggedOut = await logout(request('/api/auth/logout', modCookie, {}));
  assert.equal(loggedOut.status, 200);
  assert.match(loggedOut.headers.get('set-cookie'), /zcatchers_session=;.*Max-Age=0/);
  assert.equal(await getRequestSession(request('/api/auth/me', modCookie)), null);
  assert.ok(await getRequestSession(request('/api/auth/me', passiveCookie)));

  await expect(action(memberCookie, await activation(peer, false)), 403);
  await expect(action(peerCookie, await activation(mod, false)), 403);
  await expect(action(peerCookie, await activation(owner, false)), 403);
  await expect(action(ownerCookie, await activation(owner, false)), 403);
  const disable = await activation(member, false);
  await db.exec("ALTER TABLE public.moderation_actions ADD CONSTRAINT test_activation_audit CHECK (action <> 'deactivate_member') NOT VALID");
  const originalConsoleError = console.error;
  try {
    console.error = () => {};
    await expect(action(peerCookie, disable), 503);
  } finally {
    console.error = originalConsoleError;
    await db.exec('ALTER TABLE public.moderation_actions DROP CONSTRAINT test_activation_audit');
  }
  assert.ok(await getRequestSession(request('/api/auth/me', memberCookie)));
  assert.equal((await profile(member.id)).is_active, true);
  await expect(action(peerCookie, disable), 200);
  await expect(action(peerCookie, disable), 409);
  assert.equal((await profile(member.id)).role, 'member');
  assert.equal(await getRequestSession(request('/api/auth/me', memberCookie)), null);
  await assert.rejects(() => signIn(member), /verify your session/);
  await expect(action(peerCookie, await activation(member, true)), 200);
  assert.equal(await getRequestSession(request('/api/auth/me', memberCookie)), null);
  assert.ok(await getRequestSession(request('/api/auth/me', await signIn(member))));
  await expect(action(peerCookie, disable), 409);
  assert.deepEqual((await db.query(`SELECT actor_id, target_id, action FROM public.moderation_actions
    WHERE target_id = $1 ORDER BY id`, [member.id])).rows,
  ['deactivate_member', 'reactivate_member'].map(action => ({ actor_id: peer.id, target_id: member.id, action })));

  await db.query('INSERT INTO public.community_admission_blocks(discord_id) VALUES ($1)', [blocked.discord_id]);
  await expect(action(peerCookie, await activation(blocked, true)), 403);
  await expect(action(ownerCookie, await activation(blocked, true)), 403);
  const oldOwnerToggle = await dbRpc('moderate_roster_member', { p_actor_id: owner.id, p_actor_discord_id: owner.discord_id,
    p_target_id: blocked.id, p_action: 'toggle_active', p_updates: { is_active: true } });
  assert.equal(oldOwnerToggle.error?.code, 'PT403');

  const stale = await signIn(mod);
  await setTime(stale, "signed_in_at = now() - interval '16 minutes'");
  await expect(action(stale, await activation(member, false)), 428);
  assert.ok(await getRequestSession(request('/api/auth/me', stale)));
  const staleOwner = await signIn(owner);
  await setTime(staleOwner, "signed_in_at = now() - interval '16 minutes'");
  for (const actionName of ['set_moderator', 'delete_member', 'purge_seed_members', 'adjust_passes', 'clear_metastrike_log']) {
    await expect(action(staleOwner, { action: actionName, member_id: member.id }), 428);
  }
  await expect(webhook(request('/api/mod/webhook', staleOwner, { action: 'verify' })), 428);

  const reviewedCandidate = await activation(candidate, false);
  const promoteBody = { action: 'set_moderator', member_id: candidate.id, expected_role: 'member', new_role: 'moderator',
    expected_discord_id: candidate.discord_id, expected_access_version: reviewedCandidate.expected_access_version };
  beforeActiveWrite = () => db.query("UPDATE public.members SET role = 'moderator' WHERE id = $1", [candidate.id]);
  await expect(action(peerCookie, reviewedCandidate), 403);
  assert.equal(await getRequestSession(request('/api/auth/me', candidateCookie)), null);
  const promoted = await signIn(candidate);
  assert.equal((await verifyModeratorSession(request('/api/mod', promoted))).authorized, true);
  await expect(action(peerCookie, { ...promoteBody, expected_role: 'moderator', new_role: 'member' }), 403);
  const demote = { ...promoteBody, expected_role: 'moderator', new_role: 'member' };
  await expect(action(ownerCookie, demote), 409);
  await expect(action(ownerCookie, { ...demote, expected_access_version: (await profile(candidate.id)).access_version }), 200);
  assert.equal(await getRequestSession(request('/api/auth/me', promoted)), null);

  const raceCookie = await signIn(peer);
  beforeActiveWrite = () => dbRpc('revoke_member_session', { p_token_digest: digest(raceCookie) });
  await expect(action(raceCookie, await activation(member, false)), 401);
  assert.equal((await profile(member.id)).is_active, true);
  await expect(action(ownerCookie, await activation(mod, false)), 200);
  assert.equal(await getRequestSession(request('/api/auth/me', passiveCookie)), null);
  await expect(action(ownerCookie, await activation(mod, true)), 200);
  assert.equal(await getRequestSession(request('/api/auth/me', passiveCookie)), null);
  assert.ok(await getRequestSession(request('/api/auth/me', await signIn(mod))));

  const relinked = await signIn(peer);
  await db.query("UPDATE public.members SET discord_id = '3000' WHERE id = $1", [peer.id]);
  await db.query('UPDATE public.members SET discord_id = $2 WHERE id = $1', [peer.id, peer.discord_id]);
  assert.equal(await getRequestSession(request('/api/auth/me', relinked)), null);

  const guild = '1234567890';
  process.env.DISCORD_COMMUNITY_GUILD_ID = guild;
  const originalFetch = globalThis.fetch;
  try {
    for (const [status, body, outcome] of [
      [200, { user: { id: '2200' }, pending: false }, guild],
      [200, { user: { id: '2200' }, pending: true }, null],
      [404, { code: 10007 }, null],
      [503, {}, 'unavailable'],
      [200, { user: { id: '2201' } }, 'unavailable'],
    ]) {
      globalThis.fetch = async (url, init) => {
        assert.equal(url, `https://discord.com/api/v10/users/@me/guilds/${guild}/member`);
        assert.equal(init.headers.Authorization, 'Bearer provider-fixture');
        return Response.json(body, { status });
      };
      if (outcome === 'unavailable') {
        await assert.rejects(verifyCommunityGuild('provider-fixture', '2200'), /Could not verify/);
      } else {
        assert.equal(await verifyCommunityGuild('provider-fixture', '2200'), outcome);
      }
    }
  } finally {
    globalThis.fetch = originalFetch;
  }

  const admissionAction = (cookie, id, decision) => action(cookie, {
    action: 'set_community_admission', discord_id: id, decision,
  });
  const claimCookie = (discordId, verifiedGuildId = null) => 'zcatchers_claim_token=' + createClaimToken({
    discordId, verifiedGuildId, discordUsername: 'Similar Name', discordHandle: '@verified',
    avatarUrl: null, isModerator: false,
  }, 10);
  const registration = { discord_username: 'Similar Name', discord_handle: '@editable',
    journal_url: 'https://discord.com/channels/1/2', timezone: 'UTC', bedtime_local: '23:00', wake_time_local: '07:00' };
  const finishClaim = (discordId, server = null, expectedId = discordId) => claimProfile(request('/api/auth/claim-profile',
    claimCookie(discordId, server), { ...registration, expected_discord_id: expectedId }));
  await expect(getRoster(request('/api/members')), 401);
  await expect(claimDetails(request('/api/auth/claim-profile', claimCookie('2200'))), 403);
  await expect(finishClaim('2200'), 403);
  await expect(finishClaim('2200', '8181'), 403);
  await expect(finishClaim('2200', guild, null), 400);
  const mismatch = await expect(finishClaim('2200', guild, '2201'), 409);
  assert.equal(mismatch.code, 'CLAIM_IDENTITY_CHANGED');
  assert.equal((await db.query("SELECT count(*)::int AS count FROM public.members WHERE discord_id = '2200'")).rows[0].count, 0);
  const admitted = await expect(finishClaim('2200', guild), 201);
  assert.equal(admitted.member.verified_discord_handle, '@verified');
  assert.equal(admitted.member.discord_handle, '@editable');
  await expect(finishClaim('2200', guild), 409);
  await assert.rejects(() => signIn(admitted.member), /Could not verify/);
  await expect(admissionAction(await signIn(mod), '2201', 'approve'), 403);
  await expect(admissionAction(staleOwner, '2201', 'approve'), 428);
  await expect(admissionAction(ownerCookie, owner.discord_id, 'block'), 403);
  assert.equal((await expect(admissionAction(ownerCookie, '2201', 'approve'), 200)).admission.approved, true);
  await expect(admissionAction(ownerCookie, '2201', 'approve'), 200);
  const exception = await expect(finishClaim('2201'), 201);
  const exceptionSession = await signIn(exception.member);
  await expect(admissionAction(ownerCookie, '2201', 'revoke'), 200);
  assert.equal(await getRequestSession(request('/api/auth/me', exceptionSession)), null);
  await assert.rejects(() => signIn(exception.member), /Could not verify/);
  assert.equal((await expect(admissionAction(ownerCookie, member.discord_id, 'block'), 200)).admission.blocked, true);
  await expect(admissionAction(ownerCookie, member.discord_id, 'block'), 200);
  await expect(getRoster(request('/api/members', memberCookie)), 401);
  await expect(action(await signIn(mod), await activation(member, true)), 403);
  await db.query('DELETE FROM public.members WHERE id = $1', [member.id]);
  await expect(finishClaim(member.discord_id, guild), 403);
  await expect(admissionAction(ownerCookie, member.discord_id, 'lift'), 200);
  await expect(finishClaim(member.discord_id, guild), 201);
  assert.equal((await db.query('SELECT count(*)::int AS count FROM public.community_admission_actions')).rows[0].count, 4);

  setInMemoryMember(await profile(admitted.member.id));
  const assistPath = '/api/members/nag-assist';
  const assistBody = { sleeper_id: admitted.member.id, visitor_id: 'ignored-by-server' };
  await expect(postAssist(request(assistPath, null, assistBody)), 401);
  await expect(getAssist(request(assistPath + '?sleeper_id=' + admitted.member.id)), 401);
  const missing = '10000000-0000-4000-8000-000000000021';
  await expect(postAssist(request(assistPath, ownerCookie, { sleeper_id: missing })), 404);
  await expect(getAssist(request(assistPath + '?sleeper_id=' + missing, ownerCookie)), 404);
  const previousClock = Settings.now;
  const assistCycle = '2026-12-10';
  try {
    Settings.now = () => DateTime.fromISO('2026-12-11T16:00:00Z').toMillis();
    setInMemorySleepLog({ member_id: admitted.member.id, cycle_date: assistCycle, timezone: 'UTC',
      status: 'late', in_bed_at: '2026-12-11T02:00:00Z' });
    const firstAssist = await expect(postAssist(request(assistPath, ownerCookie, assistBody)), 200);
    const duplicateAssist = await expect(postAssist(request(assistPath, ownerCookie, { ...assistBody, visitor_id: 'new' })), 200);
    const count = await expect(getAssist(request(assistPath + '?sleeper_id=' + admitted.member.id, ownerCookie)), 200);
    assert.equal(firstAssist.local_date, assistCycle);
    assert.equal(firstAssist.alreadyAssisted, false);
    assert.equal(duplicateAssist.local_date, assistCycle);
    assert.equal(duplicateAssist.alreadyAssisted, true);
    assert.equal(duplicateAssist.totalAssists, 1);
    assert.equal(count.local_date, assistCycle);
    assert.equal(count.totalAssists, 1);
  } finally {
    Settings.now = previousClock;
  }
  await db.query('UPDATE public.members SET is_active = false WHERE id = $1', [admitted.member.id]);
  setInMemoryMember(await profile(admitted.member.id));
  await expect(postAssist(request(assistPath, ownerCookie, assistBody)), 404);

  for (const role of ['anon', 'authenticated']) {
    await db.exec('SET ROLE ' + role);
    await assert.rejects(db.query('SELECT token_digest FROM public.member_sessions'), { code: '42501' });
    await assert.rejects(db.query("SELECT public.read_member_session('abc', 43200, true)"), { code: '42501' });
    await assert.rejects(db.query('SELECT * FROM public.community_admission_blocks'), { code: '42501' });
    await assert.rejects(db.query('SELECT * FROM public.community_admission_actions'), { code: '42501' });
    await assert.rejects(db.query("SELECT public.get_community_admission('2200')"), { code: '42501' });
    await db.exec('RESET ROLE');
  }
  for (const [read, write] of [[oldLoginPage, oldLogin], [oldRegisterPage, oldRegister]]) {
    assert.equal((await write()).status, 410);
    const redirect = await read(new Request(origin + '/api/auth/retired', { headers: { Host: 'unexpected.test' } }));
    assert.equal(redirect.status, 302);
    assert.ok(!redirect.headers.get('location').includes('unexpected.test'));
  }
  console.log('Verified cookie-only authentication, session and activation transactions, role transitions, expiry, and database grants.');
} finally {
  await db.close();
}
