import { accountRoute } from '@/lib/memberResponse';
import { getRequestSession, SessionUnavailableError } from '@/lib/auth';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/db';
import { punishmentDependencyResponse, punishmentResponse, punishmentRpcResponse } from '@/lib/punishments';

async function handleGET(request: Request) {
  let session;
  try {
    session = await getRequestSession(request);
  } catch (error) {
    return punishmentDependencyResponse('member read', error instanceof SessionUnavailableError ? error.databaseCode : undefined);
  }
  if (!session?.discordId) return punishmentResponse({ error: 'Sign in with Discord.' }, 401);

  const memberId = new URL(request.url).searchParams.get('memberId');
  if (memberId !== null && memberId !== session.memberId) {
    return punishmentResponse({ error: 'Only your own punishments are available here.' }, 403);
  }
  if (!isSupabaseConfigured) return punishmentDependencyResponse('member read');

  const { data, error } = await supabaseAdmin.rpc('get_member_punishments', {
    p_member_id: session.memberId,
    p_discord_id: session.discordId,
    p_details: true,
  });
  return punishmentRpcResponse('member read', data, error);
}

export const GET = accountRoute(handleGET, 'MEMBER_REQUIRED');
