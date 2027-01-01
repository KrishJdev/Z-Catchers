import { apiError } from '@/lib/errorMessages';
import { getRequestSession, isSameOriginMutation } from '@/lib/auth';
import { getMemberByIdSafe, MemberNotFoundError, supabaseAdmin } from '@/lib/db';
import { punishmentResponse, UUID_PATTERN } from '@/lib/punishments';
import { loadRosterSleepEvidence, resolveRosterSleep } from '@/lib/rosterSleep';
import { DateTime } from 'luxon';

function assistError(code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'MEMBER_UNAVAILABLE' | 'INVALID_REMINDER' |
  'SERVICE_UNAVAILABLE' | 'SAVE_UNCONFIRMED') {
  const failure = apiError({ code });
  return punishmentResponse(failure.body, failure.status);
}

async function findSleeper(memberId: string | null) {
  if (!memberId || !UUID_PATTERN.test(memberId)) return null;
  const { data, error } = await getMemberByIdSafe(memberId, { requireFresh: true });
  if (error && !(error instanceof MemberNotFoundError)) throw error;
  return data?.is_active ? data : null;
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginMutation(request)) return assistError('FORBIDDEN');
    const session = await getRequestSession(request);
    if (!session) return assistError('UNAUTHORIZED');
    const body = await request.json().catch(() => null);
    if (typeof body?.sleeper_id !== 'string' || !UUID_PATTERN.test(body.sleeper_id)) {
      return assistError('INVALID_REMINDER');
    }
    const sleeper = await findSleeper(body.sleeper_id);
    if (!sleeper) return assistError('MEMBER_UNAVAILABLE');
    const now = DateTime.utc();
    const evidence = await loadRosterSleepEvidence(now, sleeper.id);
    const { cycleDate: cycle } = resolveRosterSleep(sleeper, now, evidence.get(sleeper.id));
    const { data, error } = await supabaseAdmin.rpc('record_community_nag_assist', {
      p_actor_id: session.memberId, p_actor_discord_id: session.discordId, p_session_digest: session.digest,
      p_target_id: sleeper.id, p_cycle_date: cycle,
    });
    if (error && /^PT(400|401|404)$/.test(error.code)) {
      return assistError(error.code === 'PT401' ? 'UNAUTHORIZED'
        : error.code === 'PT404' ? 'MEMBER_UNAVAILABLE' : 'INVALID_REMINDER');
    }
    if (error || !data) throw error;
    return punishmentResponse({ success: true, sleeper_id: sleeper.id, local_date: cycle, ...data });
  } catch {
    return assistError('SAVE_UNCONFIRMED');
  }
}

export async function GET(request: Request) {
  try {
    if (!await getRequestSession(request)) return assistError('UNAUTHORIZED');
    const sleeperId = new URL(request.url).searchParams.get('sleeper_id');
    if (!sleeperId || !UUID_PATTERN.test(sleeperId)) return assistError('INVALID_REMINDER');
    const sleeper = await findSleeper(sleeperId);
    if (!sleeper) return assistError('MEMBER_UNAVAILABLE');
    const now = DateTime.utc();
    const evidence = await loadRosterSleepEvidence(now, sleeper.id);
    const { cycleDate: cycle } = resolveRosterSleep(sleeper, now, evidence.get(sleeper.id));
    const { count, error } = await supabaseAdmin.from('notification_logs').select('id', { count: 'exact', head: true })
      .eq('member_id', sleeper.id).like('notification_type', 'NAG_ASSIST:%').eq('local_date', cycle);
    if (error) throw error;
    return punishmentResponse({ sleeper_id: sleeper.id, local_date: cycle, totalAssists: count ?? 0 });
  } catch {
    return assistError('SERVICE_UNAVAILABLE');
  }
}
