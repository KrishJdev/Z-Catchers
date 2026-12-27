import { NextResponse } from 'next/server';
import { getRequestSession } from '@/lib/auth';
import { supabaseAdmin, setInMemorySleepLog } from '@/lib/db';
import { isSleepShortcut, quickSleepEntry } from '@/lib/quickSleep';

export async function POST(request: Request) {
  const unavailable = () => NextResponse.json({ error: 'Could not verify sleep status.' }, { status: 503 });
  try {
    const body = await request.json().catch(() => null);
    if (!isSleepShortcut(body)) return NextResponse.json({ error: 'Invalid shortcut.' }, { status: 400 });
    const session = await getRequestSession(request);
    if (!session || session.memberId !== body.expectedMemberId) {
      return NextResponse.json({ error: 'Account changed. Sign in again.' }, { status: 401 });
    }
    const { data: member, error: lookupError } = await supabaseAdmin.from('members').select('*')
      .eq('id', session.memberId).eq('discord_id', session.discordId).eq('is_active', true).maybeSingle();
    if (lookupError) return unavailable();
    if (!member) return NextResponse.json({ error: 'Profile unavailable.' }, { status: 403 });

    const entry = quickSleepEntry(member, body);
    if (!entry) return NextResponse.json({ error: body.action === 'in-bed'
      ? 'Check in from six hours before bedtime until your scheduled wake time.'
      : 'Review your check-in and use the dashboard wake controls.' }, { status: 409 });

    const { data, error } = await supabaseAdmin.rpc('quick_sleep', {
      p_digest: session.digest, p_version: body.expectedUpdatedAt, p_action: body.action, p_entry: entry,
    });
    if (error?.code === 'PT403' || error?.code === 'PT409') {
      return NextResponse.json({ error: error.message }, { status: Number(error.code.slice(2)) });
    }
    if (error || typeof data?.changed !== 'boolean') return unavailable();
    if (data.sleep_log) setInMemorySleepLog(data.sleep_log);
    return NextResponse.json({ success: true, changed: data.changed });
  } catch {
    return unavailable();
  }
}
