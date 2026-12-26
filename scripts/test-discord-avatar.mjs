import assert from 'node:assert/strict';
import { syncDiscordAvatar, computeDiscordAvatarUrl } from '../src/lib/discordAvatar.ts';

const hash = 'a'.repeat(32);
const member = { id: 'member', discord_id: '123', avatar_url: 'old' };
const originalFetch = globalThis.fetch;
const token = process.env.DISCORD_BOT_TOKEN;
let calls = 0;
let writes = 0;
let profile = { id: '123', avatar: 'a_' + hash };
globalThis.fetch = async (url, options) => {
  calls++;
  assert.equal(url, 'https://discord.com/api/v10/users/' + member.discord_id);
  assert.equal(options.headers.Authorization, 'Bot test');
  assert.equal(options.cache, 'no-store');
  if (profile instanceof Error) throw profile;
  return profile instanceof Response ? profile : Response.json(profile);
};
const sync = () => syncDiscordAvatar(member, async (id, patch, options) => {
  writes++;
  assert.equal(id, member.id);
  assert.deepEqual(options.conditions, { discord_id: member.discord_id, is_active: true, avatar_url: 'old' });
  assert.deepEqual(Object.keys(patch), ['avatar_url']);
  return { data: patch, error: null };
});
try {
  delete process.env.DISCORD_BOT_TOKEN;
  assert.equal(await sync(), 'old');
  assert.equal(calls, 0);
  process.env.DISCORD_BOT_TOKEN = 'test';
  assert.equal(await sync(), 'https://cdn.discordapp.com/avatars/123/a_' + hash + '.gif?size=256');
  await sync();
  assert.equal(calls, 1);
  member.discord_id = '124';
  profile = { id: '124', avatar: null, discriminator: '0' };
  assert.equal(await sync(), 'https://cdn.discordapp.com/embed/avatars/0.png');
  assert.equal(computeDiscordAvatarUrl('124', null, '0012'), 'https://cdn.discordapp.com/embed/avatars/2.png');
  for (profile of [{ id: '999', avatar: hash }, { id: '126' }, new Error('timeout'), new Response(null, { status: 503 })]) {
    member.discord_id = String(Number(member.discord_id) + 1);
    assert.equal(await sync(), 'old');
  }
  member.discord_id = '129';
  profile = { id: '129', avatar: hash };
  member.avatar_url = 'https://cdn.discordapp.com/avatars/129/' + hash + '.png?size=256';
  assert.equal(await sync(), member.avatar_url);
  assert.equal(writes, 2);
  assert.equal(calls, 7);
} finally {
  globalThis.fetch = originalFetch;
  if (token === undefined) delete process.env.DISCORD_BOT_TOKEN;
  else process.env.DISCORD_BOT_TOKEN = token;
}
