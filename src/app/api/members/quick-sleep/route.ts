import { memberResponse } from '@/lib/memberResponse';
import { getRequestSession } from '@/lib/auth';
import { supabaseAdmin, setInMemorySleepLog } from '@/lib/db';
import { isSleepShortcut, quickSleepEntry } from '@/lib/quickSleep';

const respond = memberResponse('INVALID_SLEEP');

export async function POST(request: Request) {
  const unavailable = () => respond({ error: 'Could not verify sleep status.' }, { status: 503 });
  try {
    const body = await request.json().catch(() => null);
    if (!isSleepShortcut(body)) return respond({ error: 'Invalid shortcut.' }, { status: 400 });
    const session = await getRequestSession(request);
    if (!session || session.memberId !== body.expectedMemberId) {
      return respond({ error: 'Account changed. Sign in again.' }, { status: 401 });
    }
    const { data: member, error: lookupError } = await supabaseAdmin.from('members').select('*')
      .eq('id', session.memberId).eq('discord_id', session.discordId).eq('is_active', true).maybeSingle();
    if (lookupError) return unavailable();
    if (!member) return respond({ error: 'Profile unavailable.' }, { status: 403 });

    const entry = quickSleepEntry(member, body);
    if (!entry) return respond({ error: body.action === 'in-bed'
      ? 'Check in from six hours before bedtime until your scheduled wake time.'
      : 'Review your check-in and use the dashboard wake controls.' }, { status: 409 });

    const { data, error } = await supabaseAdmin.rpc('quick_sleep', {
      p_digest: session.digest, p_version: body.expectedUpdatedAt, p_action: body.action, p_entry: entry,
    });
    if (error?.code === 'PT403' || error?.code === 'PT409') {
      return respond({ error: 'Could not complete this action.' }, { status: Number(error.code.slice(2)) });
    }
    if (error || typeof data?.changed !== 'boolean') return unavailable();
    if (data.sleep_log) setInMemorySleepLog(data.sleep_log);
    return respond({ success: true, changed: data.changed });
  } catch {
    return unavailable();
  }
}
