import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAppearance, latestAppearance } from '../src/lib/appearance.ts';
import { AppearanceProvider, Snowfall, Snowfield, WinterThemeControl } from '../src/components/Appearance.tsx';

const off = { winter_enabled: false, revision: 0 };
const on = { winter_enabled: true, revision: 1 };
assert.equal(latestAppearance(null, null), null);
assert.equal(latestAppearance(on, null), on);
assert.equal(latestAppearance(on, off), on);
assert.equal(latestAppearance(off, on), on);
assert.equal(parseAppearance({ winter_enabled: 'true', revision: 1 }), null);
assert.deepEqual(parseAppearance({ ...off, private: 'redacted' }), off);
const initial = renderToStaticMarkup(createElement(AppearanceProvider, null,
  createElement(WinterThemeControl), createElement(Snowfall)));
assert.match(initial, /role="switch" aria-checked="false"[^>]+disabled/);
assert.doesNotMatch(initial, /winter-snow/);
const snow = renderToStaticMarkup(createElement(Snowfield));
assert.match(snow, /aria-hidden="true" class="winter-snow"/);
assert.equal(snow.match(/<span/g).length, 96);
assert.equal(snow.match(/<svg/g).length, 24);
for (const side of ['left', 'right']) assert.equal(snow.match(new RegExp('snow-' + side, 'g')).length, 8);
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const css = read('src/app/globals.css');
assert.match(css, /max-width: 767px[^}]+nth-child\(n \+ 49\)[^}]+display: none/);
assert.match(css, /\[data-season="winter"\] \[data-snow-cap\]::before[^}]+pointer-events: none/);
assert.match(read('src/components/ModDrawer.tsx'), /isOwner && activeTab === 'webhook' && \(\s*<div[^>]*>\s*<WinterThemeControl/);
assert.match(read('src/app/globals.css'), /prefers-reduced-motion: reduce[^}]+animation-play-state: paused/);

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://winter-fixture.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'winter-test-key';
const { supabaseAdmin } = await import('../src/lib/db.ts');
const { createDatabaseSession, sessionDigest } = await import('./fixtures/member-session.mjs');
const { GET } = await import('../src/app/api/appearance/route.ts');
const { POST } = await import('../src/app/api/mod/route.ts');
const schema = read('supabase/schema.sql');
const migration = read('supabase/migrations/20261225221200_winter_theme.sql');
assert.ok(schema.includes(migration));
const db = new PGlite({ extensions: { pgcrypto } });
try {
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_user::text';
  `);
  await db.exec(schema);
  const { rows: [owner, moderator, member] } = await db.query(`
    INSERT INTO public.members (discord_username, discord_id, journal_url, bedtime_local, timezone, role)
    VALUES ('Owner','1001','https://discord.com/channels/1/2','23:00','UTC','owner'),
      ('Mod','1002','https://discord.com/channels/1/2','23:00','UTC','moderator'),
      ('Member','1003','https://discord.com/channels/1/2','23:00','UTC','member')
    RETURNING id, discord_id`);
  const session = row => createDatabaseSession(db, row.id, row.discord_id);
  const token = await session(owner);
  const modToken = await session(moderator);
  const memberToken = await session(member);
  const stale = await session(owner);
  await db.query("UPDATE member_sessions SET signed_in_at = now() - interval '2 hours' WHERE token_digest = $1", [sessionDigest(stale)]);
  for (const role of ['anon', 'authenticated']) {
    await db.exec('SET ROLE ' + role);
    await assert.rejects(db.query('SELECT * FROM push_action_settings'), { code: '42501' });
    await assert.rejects(db.query('SELECT set_push_action_flag(NULL,NULL,NULL,900,NULL,true,0)'), { code: '42501' });
    await assert.rejects(db.query('SELECT * FROM site_appearance'), { code: '42501' });
    await assert.rejects(db.query('SELECT set_winter_theme(NULL,NULL,NULL,900,true,0)'), { code: '42501' });
    await db.exec('RESET ROLE');
  }
  await db.exec('SET ROLE service_role');
  await assert.rejects(db.query('UPDATE site_appearance SET winter_enabled = true'), { code: '42501' });
  await assert.rejects(db.query('UPDATE push_action_settings SET personal=true'), { code: '42501' });
  const direct = (actor, key) => db.query('SELECT set_winter_theme($1,$2,$3,900,true,0)',
    [actor.id, actor.discord_id, sessionDigest(key)]);
  await assert.rejects(direct(moderator, modToken), { code: 'PT403' });
  await assert.rejects(direct(owner, modToken), { code: 'PT401' });
  await assert.rejects(direct(owner, stale), { code: 'PT428' });

  let unavailable = false;
  supabaseAdmin.from = table => ({
    select(fields) {
      if (table === 'push_action_settings') return {
        single: async () => unavailable ? { error: {} } : { data: (await db.query('SELECT * FROM push_action_settings')).rows[0] },
      };
      assert.equal(table, 'site_appearance');
      assert.equal(fields, 'winter_enabled,revision');
      return { single: async () => unavailable ? { error: { message: 'internal' } } :
        { data: (await db.query('SELECT * FROM site_appearance')).rows[0] } };
    },
  });
  supabaseAdmin.rpc = async (name, params) => {
    assert.ok(['read_member_session', 'set_winter_theme', 'set_push_action_flag'].includes(name));
    const args = Object.keys(params).map((key, i) => key + ' => $' + (i + 1));
    try {
      const result = await db.query('SELECT public.' + name + '(' + args.join(',') + ') AS data', Object.values(params));
      return result.rows[0];
    } catch (error) {
      return { error };
    }
  };
  const origin = 'http://localhost:3000';
  const enable = { action: 'set_winter_theme', winter_enabled: true, expected_revision: 0 };
  const post = (key, body = enable, source = origin) => POST(new Request(origin + '/api/mod', {
    method: 'POST', body: JSON.stringify(body),
    headers: { ...(source && { Origin: source }), ...(key && { Cookie: 'zcatchers_session=' + key }) },
  }));
  const { GET: modRead } = await import('../src/app/api/mod/route.ts');
  const flags = key => modRead(new Request(origin + '/api/mod?view=push_actions', {
    headers: { Cookie: 'zcatchers_session=' + key },
  }));
  const change = { action: 'set_push_action_flag', flag: 'personal', enabled: true, expected_revision: 0 };
  assert.equal((await flags(modToken)).status, 403);
  assert.equal((await post(modToken, change)).status, 403);
  assert.equal((await post(memberToken, change)).status, 403);
  assert.equal((await post(stale, change)).status, 428);
  assert.equal((await post(token, change, null)).status, 403);
  for (const invalid of [{ flag: 'other' }, { enabled: 1 }, { expected_revision: -1 }]) {
    assert.equal((await post(token, { ...change, ...invalid })).status, 400);
  }
  assert.equal((await (await flags(stale)).json()).needsSignIn, true);
  assert.equal((await (await flags(token)).json()).needsSignIn, false);
  const initialFlags = await flags(token);
  assert.equal(initialFlags.headers.get('cache-control'), 'private, no-store');
  assert.equal((await initialFlags.json()).personal, false);
  assert.equal((await post(token, change)).status, 200);
  assert.equal((await post(token, { ...change, flag: 'community' })).status, 409);
  assert.equal((await post(token, { ...change, expected_revision: 1 })).status, 200);
  const latest = await (await flags(token)).json();
  assert.equal(latest.personal, true);
  assert.equal(latest.community, false);
  assert.equal(latest.revision, 1);
  const { effectivePushFlags } = await import('../src/lib/pushActionSettings.ts');
  process.env.PERSONAL_PUSH_ACTIONS = 'true';
  process.env.COMMUNITY_PUSH_ACTIONS = 'true';
  unavailable = true;
  assert.equal((await flags(token)).status, 503);
  assert.deepEqual(await effectivePushFlags(), { personal: false, community: false });
  unavailable = false;
  await db.exec('RESET ROLE');
  const migrationFlags = read('supabase/migrations/20270104_push_action_settings.sql');
  assert.ok(schema.includes(migrationFlags));
  // A concurrent Nagged! tap takes the session lock before reading settings.
  assert.match(migrationFlags, /FROM public\.member_sessions[^;]+FOR SHARE;\s+SELECT [^;]+FROM public\.push_action_settings WHERE singleton FOR UPDATE;\s+PERFORM public\.require_recent_staff_session/);
  await db.exec(migrationFlags);
  assert.deepEqual(await effectivePushFlags(), { personal: true, community: false });
  assert.deepEqual((await db.query("SELECT details FROM moderation_actions WHERE action='set_push_action_flag'")).rows,
    [{ details: { flag: 'personal', old: false, new: true, revision: 1 } }]);
  await db.exec('SET ROLE service_role');
  const initialRead = await GET();
  assert.equal(initialRead.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await initialRead.json(), off);
  unavailable = true;
  assert.equal((await GET()).status, 503);
  unavailable = false;
  assert.equal((await post(null)).status, 401);
  assert.equal((await post(memberToken)).status, 403);
  assert.equal((await post(modToken)).status, 403);
  assert.equal((await post(stale)).status, 428);
  assert.equal((await post(token, enable, null)).status, 403);
  assert.equal((await post(token, enable, 'https://other.example')).status, 403);
  for (const value of [null, 'true', 1, undefined]) {
    assert.equal((await post(token, { ...enable, winter_enabled: value })).status, 400);
  }
  for (const value of [null, -1, 0.5, '0', 2147483648]) {
    assert.equal((await post(token, { ...enable, expected_revision: value })).status, 400);
  }
  const race = await Promise.all([post(token), post(token)]);
  assert.deepEqual(race.map(r => r.status).sort(), [200, 409]);
  assert.deepEqual(await race.find(r => r.ok).json(), on);
  assert.deepEqual(await (await GET()).json(), on);
  assert.deepEqual(await (await post(token, { ...enable, expected_revision: 1 })).json(), on);
  const disable = { ...enable, winter_enabled: false, expected_revision: 1 };
  assert.deepEqual(await (await post(token, disable)).json(), { ...off, revision: 2 });
  assert.deepEqual(await (await GET()).json(), { ...off, revision: 2 });
  await db.exec('RESET ROLE');
  const audit = await db.query("SELECT actor_id, target_id, details FROM moderation_actions WHERE action='set_winter_theme' ORDER BY id");
  assert.deepEqual(audit.rows, [
    { actor_id: owner.id, target_id: null, details: { old: false, new: true, revision: 1 } },
    { actor_id: owner.id, target_id: null, details: { old: true, new: false, revision: 2 } },
  ]);
  // An audit failure must roll back the setting as well.
  await db.exec("ALTER TABLE moderation_actions ADD CONSTRAINT fail_audit CHECK (action <> 'set_winter_theme') NOT VALID");
  await assert.rejects(db.query('SELECT set_winter_theme($1,$2,$3,900,true,2)',
    [owner.id, owner.discord_id, sessionDigest(token)]), { code: '23514' });
  assert.deepEqual(await (await GET()).json(), { ...off, revision: 2 });
} finally {
  await db.close();
}
