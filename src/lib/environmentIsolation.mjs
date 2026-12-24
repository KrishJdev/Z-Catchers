const productionProject = 'shmcmieqytyegbeyemkn';
const productionApp = 'z-catchers.vercel.app';
const offlineDatabase = 'https://placeholder.supabase.co';
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

function parseOrigin(value, name) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be an HTTP(S) origin.`);
  }
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      !(url.protocol === 'https:' || (url.protocol === 'http:' && loopbackHosts.has(url.hostname)))) {
    throw new Error(`${name} must be an HTTPS origin or a local HTTP origin.`);
  }
  return url;
}

function isProductionDatabase(url) {
  return url.hostname.split('.').includes(productionProject);
}

function usesProductionProjectKey(key) {
  // A legacy Supabase JWT exposes its project ref in the payload. This check also
  // catches a production key copied into a loopback or distinct Preview setup.
  try {
    const payload = key.trim().split('.')[1];
    return Boolean(payload && JSON.parse(Buffer.from(payload, 'base64url').toString()).ref === productionProject);
  } catch {
    return false;
  }
}

export function assertIsolatedSupabase(env, { requireDatabase = false, loopbackOnly = false } = {}) {
  const url = parseOrigin(env.NEXT_PUBLIC_SUPABASE_URL?.trim() || offlineDatabase, 'NEXT_PUBLIC_SUPABASE_URL');
  if (isProductionDatabase(url) || [env.NEXT_PUBLIC_SUPABASE_ANON_KEY, env.SUPABASE_SERVICE_ROLE_KEY]
    .some(key => key && usesProductionProjectKey(key))) {
    throw new Error('Production Supabase settings are forbidden outside the production deployment.');
  }

  if (url.origin === offlineDatabase) {
    if (requireDatabase) throw new Error('Configure a disposable Supabase instance before running this command.');
    if (env.SUPABASE_SERVICE_ROLE_KEY || (env.NEXT_PUBLIC_SUPABASE_ANON_KEY && env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-anon-key')) {
      throw new Error('Remove Supabase keys when using offline mode.');
    }
    return;
  }

  if (loopbackHosts.has(url.hostname)) return;
  if (loopbackOnly || !env.ZC_ISOLATED_SUPABASE_URL ||
      parseOrigin(env.ZC_ISOLATED_SUPABASE_URL, 'ZC_ISOLATED_SUPABASE_URL').origin !== url.origin) {
    throw new Error('Use loopback Supabase or explicitly configure the separate hosted project in ZC_ISOLATED_SUPABASE_URL.');
  }
}

export function assertAppEnvironment(env, { development = false } = {}) {
  const ci = env.GITHUB_ACTIONS === 'true';
  if (!development && !ci && env.VERCEL === '1' && env.VERCEL_ENV === 'production' &&
      (!env.VERCEL_TARGET_ENV || env.VERCEL_TARGET_ENV === 'production')) return;

  assertIsolatedSupabase(env, { loopbackOnly: ci });
  const vercelProductionHost = env.VERCEL_PROJECT_PRODUCTION_URL?.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
  for (const name of ['NEXT_PUBLIC_APP_URL', 'APP_URL']) {
    if (!env[name]?.trim()) continue;
    const { hostname } = parseOrigin(env[name].trim(), name);
    if (hostname === productionApp || hostname.endsWith(`.${productionApp}`) || hostname === vercelProductionHost) {
      throw new Error(`${name} points at the production deployment.`);
    }
  }
}

export const unitTestEnvironment = {
  NODE_ENV: 'test',
  NEXT_PUBLIC_SUPABASE_URL: '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
  SUPABASE_SERVICE_ROLE_KEY: '',
  DISCORD_CLIENT_ID: '',
  DISCORD_CLIENT_SECRET: '',
  DISCORD_COMMUNITY_WEBHOOK_URL: '',
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: '',
  VAPID_PRIVATE_KEY: '',
  VAPID_SUBJECT: '',
  NEXT_PUBLIC_APP_URL: '',
  APP_URL: '',
  CRON_SECRET: '',
  SESSION_SECRET: '',
  SESSION_IDLE_HOURS: '',
  STAFF_SESSION_ABSOLUTE_DAYS: '',
  MEMBER_SESSION_ABSOLUTE_DAYS: '',
  STAFF_RECENT_SIGN_IN_MINUTES: '',
  PIN_SALT: '',
  ALLOWED_HOSTS: '',
  TRUSTED_HOSTS: '',
  VERCEL_URL: '',
  VERCEL_PROJECT_PRODUCTION_URL: '',
  VERCEL_ENV: '',
  VERCEL_TARGET_ENV: '',
  VERCEL: '',
};
