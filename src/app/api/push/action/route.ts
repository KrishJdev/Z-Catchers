import { getRequestSession, isSameOriginMutation } from '@/lib/auth';
import { supabaseAdmin, setInMemorySleepLog } from '@/lib/db';
import { sleepRoutes, snoozeEnabled } from '@/lib/pushActions';
import { quickSleepEntry } from '@/lib/quickSleep';
import { resolveActiveSleepCycleWindow } from '@/lib/sleepEngine';

async function consumeReminder(snooze: boolean, id: string, memberId: string, digest: string) {
  const { data: ticket, error } = await supabaseAdmin.from('reminder_actions')
    .select('target_id').eq('id', id).eq('member_id', memberId).maybeSingle();
  if (error) return outcome(503);
  if (!ticket) return outcome(409);
  const { data: target, error: lookup } = await supabaseAdmin.from('members').select('*')
    .eq('id', ticket.target_id).eq('is_active', true).maybeSingle();
  if (lookup) return outcome(503);
  if (!target) return outcome(409);
  const window = resolveActiveSleepCycleWindow(target);
  const result = await supabaseAdmin.rpc(snooze ? 'consume_snooze' : 'consume_assist', {
    p_digest: digest, p_ref: id, p_cycle: window.cycleAnchorDate,
    p_bedtime: window.bedtimeTimestamp.toISO(), p_version: target.updated_at,
  });
  if (['PT401', 'PT403'].includes(result.error?.code ?? '')) return outcome(401);
  if (result.error?.code === 'PT409') return outcome(409);
  if (result.error || typeof result.data?.changed !== 'boolean') return outcome(503);
  return outcome(200, result.data.changed);
}

function outcome(status: number, changed?: boolean) {
  console.info('push_action', status === 200 ? (changed ? 'confirmed' : 'unchanged')
    : status === 401 ? 'signed-out' : status === 409 ? 'stale' : 'failed');
  return Response.json({ success: status === 200, changed }, { status });
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return outcome(403);
  try {
    const body = await request.json().catch(() => null);
    if (!body || Object.keys(body).length !== 2 ||
        (body.action !== 'snooze' && body.action !== 'nagged' && body.action !== 'in_bed' && body.action !== 'wake_up') ||
        typeof body.ref !== 'string' ||
        !/^v1\.[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(body.ref)) return outcome(400);
    const enabled = body.action === 'nagged' ? process.env.COMMUNITY_PUSH_ACTIONS : process.env.PERSONAL_PUSH_ACTIONS;
    if (enabled !== 'true' || (body.action === 'snooze' && !snoozeEnabled())) return outcome(503);
    const session = await getRequestSession(request);
    if (!session) return outcome(401);
    const id = body.ref.slice(3);
    if (body.action === 'nagged' || body.action === 'snooze') {
      return await consumeReminder(body.action === 'snooze', id, session.memberId, session.digest);
    }
    const action = sleepRoutes[body.action as keyof typeof sleepRoutes];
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
