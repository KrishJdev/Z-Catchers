import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { createClaimToken, getAppBaseUrl, hashPin, verifyClaimToken, verifyPin } from '../src/lib/auth.ts';
import { assertAppEnvironment, assertIsolatedSupabase, unitTestEnvironment } from '../src/lib/environmentIsolation.mjs';

const productionDatabase = 'https://shmcmieqytyegbeyemkn.supabase.co';
const productionApp = 'https://z-catchers.vercel.app';
const isolatedDatabase = 'https://disposable-example.supabase.co';
const localDatabase = 'http://127.0.0.1:54321';
const productionKey = `header.${Buffer.from(JSON.stringify({ ref: 'shmcmieqytyegbeyemkn' })).toString('base64url')}.signature`;
const preview = { VERCEL: '1', VERCEL_ENV: 'preview' };
const production = { VERCEL: '1', VERCEL_ENV: 'production' };
const ci = { GITHUB_ACTIONS: 'true' };

assert.doesNotThrow(() => assertAppEnvironment(preview));
assert.doesNotThrow(() => assertAppEnvironment(ci));
assert.doesNotThrow(() => assertAppEnvironment({ NEXT_PUBLIC_SUPABASE_URL: localDatabase }));
assert.doesNotThrow(() => assertAppEnvironment({
  ...preview, NEXT_PUBLIC_SUPABASE_URL: isolatedDatabase, ZC_ISOLATED_SUPABASE_URL: `${isolatedDatabase}/`,
}));
assert.throws(() => assertAppEnvironment({
  ...ci, NEXT_PUBLIC_SUPABASE_URL: isolatedDatabase, ZC_ISOLATED_SUPABASE_URL: isolatedDatabase,
}), /loopback Supabase/);
assert.throws(() => assertAppEnvironment({ NEXT_PUBLIC_SUPABASE_URL: isolatedDatabase }), /separate hosted project/);
assert.throws(() => assertAppEnvironment({ NEXT_PUBLIC_SUPABASE_URL: 'https://user:secret@localhost' }), /HTTPS origin/);
assert.throws(() => assertAppEnvironment({ NEXT_PUBLIC_SUPABASE_URL: 'http://untrusted.test' }), /HTTPS origin/);
assert.throws(() => assertIsolatedSupabase({}, { requireDatabase: true }), /disposable Supabase/);
assert.throws(() => assertAppEnvironment({ SUPABASE_SERVICE_ROLE_KEY: 'service' }), /Remove Supabase keys/);
assert.throws(() => assertAppEnvironment({ ...preview, NEXT_PUBLIC_APP_URL: productionApp }), /production deployment/);
assert.throws(() => assertAppEnvironment({
  ...preview, APP_URL: 'https://custom.example', VERCEL_PROJECT_PRODUCTION_URL: 'custom.example',
}), /production deployment/);

for (const env of [preview, ci, {}, { ...production, ...ci }, { ...production, VERCEL_TARGET_ENV: 'staging' }]) {
  assert.throws(() => assertAppEnvironment({
    ...env, NEXT_PUBLIC_SUPABASE_URL: productionDatabase, ZC_ISOLATED_SUPABASE_URL: productionDatabase,
  }), /Production Supabase/);
  assert.throws(() => assertAppEnvironment({
    ...env, NEXT_PUBLIC_SUPABASE_URL: localDatabase, SUPABASE_SERVICE_ROLE_KEY: productionKey,
  }), /Production Supabase/);
}
assert.doesNotThrow(() => assertAppEnvironment({
  ...production, NEXT_PUBLIC_SUPABASE_URL: productionDatabase, NEXT_PUBLIC_APP_URL: productionApp,
}));
assert.throws(() => assertAppEnvironment({
  ...production, NEXT_PUBLIC_SUPABASE_URL: productionDatabase,
}, { development: true }), /Production Supabase/);

const offlineTest = {
  NEXT_PUBLIC_SUPABASE_URL: productionDatabase,
  SUPABASE_SERVICE_ROLE_KEY: productionKey,
  DISCORD_COMMUNITY_WEBHOOK_URL: 'production-webhook',
  VAPID_PRIVATE_KEY: 'production-vapid',
  ...unitTestEnvironment,
};
assert.doesNotThrow(() => assertAppEnvironment(offlineTest));
assert.equal(offlineTest.DISCORD_COMMUNITY_WEBHOOK_URL, '');
assert.equal(offlineTest.VAPID_PRIVATE_KEY, '');

Object.assign(process.env, {
  VERCEL_ENV: 'preview',
  VERCEL_PROJECT_PRODUCTION_URL: 'z-catchers.vercel.app',
  NEXT_PUBLIC_APP_URL: '',
  VERCEL_URL: 'z-catchers-git-isolation-preview.vercel.app',
});
assert.equal(getAppBaseUrl(new Request(productionApp)), 'https://z-catchers-git-isolation-preview.vercel.app');
process.env.NEXT_PUBLIC_APP_URL = 'https://isolation-preview.example.test';
assert.equal(getAppBaseUrl(new Request(productionApp)), 'https://isolation-preview.example.test');

// Rehearse the app-side effects of replacing a service credential with and
// without independent signing and PIN settings.
const oldServiceKey = randomBytes(32).toString('hex');
const newServiceKey = randomBytes(32).toString('hex');
const discordId = '100000000000000100';
process.env.NODE_ENV = 'production';
process.env.SESSION_SECRET = '';
process.env.DISCORD_CLIENT_SECRET = randomBytes(32).toString('hex');
process.env.PIN_SALT = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = oldServiceKey;
const previousClaim = createClaimToken({ discordId, discordUsername: 'Isolation fixture', avatarUrl: null, isModerator: false });
const previousPin = hashPin('0123');

process.env.SUPABASE_SERVICE_ROLE_KEY = newServiceKey;
assert.equal(verifyClaimToken(previousClaim)?.discordId, discordId);
assert.equal(verifyPin('0123', previousPin), false);

process.env.SUPABASE_SERVICE_ROLE_KEY = oldServiceKey;
process.env.SESSION_SECRET = randomBytes(32).toString('hex');
process.env.PIN_SALT = randomBytes(32).toString('hex');
const independentClaim = createClaimToken({ discordId, discordUsername: 'Isolation fixture', avatarUrl: null, isModerator: false });
const independentPin = hashPin('0123');

process.env.SUPABASE_SERVICE_ROLE_KEY = newServiceKey;
assert.equal(verifyClaimToken(independentClaim)?.discordId, discordId);
assert.equal(verifyPin('0123', independentPin), true);
