import { getRequestSession, isSameOriginMutation } from '@/lib/auth';
import { supabaseAdmin, setInMemorySleepLog } from '@/lib/db';
import { sleepRoutes } from '@/lib/pushActions';
import { quickSleepEntry } from '@/lib/quickSleep';

function outcome(status: number, changed?: boolean) {
  console.info('personal_push', status === 200 ? (changed ? 'confirmed' : 'unchanged')
    : status === 401 ? 'signed-out' : status === 409 ? 'stale' : 'failed');
  return Response.json({ success: status === 200, changed }, { status });
}

export async function POST(request: Request) {
  if (process.env.PERSONAL_PUSH_ACTIONS !== 'true') return outcome(503);
  if (!isSameOriginMutation(request)) return outcome(403);
  try {
    const body = await request.json().catch(() => null);
    if (!body || Object.keys(body).length !== 2 ||
        (body.action !== 'in_bed' && body.action !== 'wake_up') ||
        typeof body.ref !== 'string' ||
        !/^v1\.[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(body.ref)) return outcome(400);
    const action = sleepRoutes[body.action as keyof typeof sleepRoutes];
    const session = await getRequestSession(request);
    if (!session) return outcome(401);
    const id = body.ref.slice(3);
    const { data: ticket, error: lookup } = await supabaseAdmin.from('personal_push_actions')
      .select('member_version,expected_in_bed_at').eq('id', id)
      .eq('member_id', session.memberId).eq('action', action).maybeSingle();
    if (lookup) return outcome(503);
    if (!ticket) return outcome(409);
    const { data: member, error: profile } = await supabaseAdmin.from('members').select('*')
      .eq('id', session.memberId).eq('discord_id', session.discordId).eq('is_active', true).maybeSingle();
    if (profile) return outcome(503);
    if (!member) return outcome(403);
    const expected = { expectedMemberId: member.id, expectedUpdatedAt: ticket.member_version };
    const entry = quickSleepEntry(member, action === 'in-bed' ? { ...expected, action }
      : { ...expected, action, mode: 'button', expectedInBedAt: ticket.expected_in_bed_at });
    // Even outside the window, a previously consumed reference can return its receipt.
    const { data, error } = await supabaseAdmin.rpc('consume_personal_push', {
      p_digest: session.digest, p_ref: id, p_action: action, p_entry: entry,
    });
    if (error?.code === 'PT403') return outcome(401);
    if (error?.code === 'PT409') return outcome(409);
    if (error || typeof data?.changed !== 'boolean') return outcome(503);
    if (data.sleep_log) setInMemorySleepLog(data.sleep_log);
    return outcome(200, data.changed);
  } catch {
    return outcome(503);
  }
}
