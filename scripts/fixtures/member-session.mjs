import { createHash, randomBytes } from 'node:crypto';
import { supabaseAdmin } from '../../src/lib/db.ts';

const sessions = new Map();
export const sessionDigest = token => createHash('sha256').update(token).digest('hex');

export function createFixtureSession(profile) {
  const { memberId, discordId = '100000000000000001', role = 'member' } =
    typeof profile === 'string' ? { memberId: profile } : profile;
  installMock();
  const token = 's2_' + randomBytes(32).toString('base64url');
  sessions.set(sessionDigest(token), { memberId, discordId, role, signedInAt: new Date().toISOString() });
  return token;
}

export async function createDatabaseSession(db, memberId, discordId) {
  const token = 's2_' + randomBytes(32).toString('base64url');
  await db.query(`
    SELECT public.create_member_session(id, discord_id, access_version, $3, 43200, 604800, 2592000)
    FROM public.members WHERE id = $1 AND discord_id = $2 AND is_active
  `, [memberId, discordId, sessionDigest(token)]);
  return token;
}

// Route tests stub the session boundary. The auth suite tests the actual SQL and cookie lifecycle.
let mockInstalled = false;
function installMock() {
  if (mockInstalled) return;
  mockInstalled = true;
  const wrappers = new WeakMap();
  let delegate = supabaseAdmin.rpc;
  Object.defineProperty(supabaseAdmin, 'rpc', {
    configurable: true,
    get() {
      const next = delegate;
      const rpc = async (name, args, options) => {
        if (name !== 'read_member_session') return next.call(supabaseAdmin, name, args, options);
        const session = sessions.get(args.p_token_digest);
        return { data: session?.discordId ? session : null, error: null };
      };
      wrappers.set(rpc, next);
      return rpc;
    },
    set(rpc) { delegate = wrappers.get(rpc) ?? rpc; },
  });
}
