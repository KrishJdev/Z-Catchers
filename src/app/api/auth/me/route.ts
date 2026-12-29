import { syncDiscordAvatar } from '@/lib/discordAvatar';
import { NextResponse } from 'next/server';
import { supabaseAdmin, type Member } from '@/lib/db';
import {
  getRequestSession,
  renewForegroundCookie,
  SessionUnavailableError,
  sanitizeMember,
} from '@/lib/auth';
import { DateTime } from 'luxon';
import { loadRosterSleepEvidence, resolveRosterSleep } from '@/lib/rosterSleep';

/** Returns the linked member with their current sleep state. */
export async function GET(request: Request) {
  try {
    const session = await getRequestSession(request);

    if (!session) {
      return NextResponse.json({ authenticated: false, member: null }, { headers: { 'Cache-Control': 'private, no-store' } });
    }

    const { data: memberData, error } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('id', session.memberId)
      .eq('discord_id', session.discordId)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: 'Could not verify your session. Try again.' }, { status: 503 });
    }
    if (!memberData) {
      return NextResponse.json({ authenticated: false, member: null }, { headers: { 'Cache-Control': 'private, no-store' } });
    }

    const nowUtc = DateTime.utc();
    // Shortcuts use this timestamp before the first roster refresh.
    const evidence = await loadRosterSleepEvidence(nowUtc, session.memberId).catch(() => null);
    if (!evidence) {
      return NextResponse.json({ error: 'Sleep status unavailable. Try again.' }, {
        status: 503, headers: { 'Cache-Control': 'private, no-store' },
      });
    }

    const { member } = resolveRosterSleep(memberData as Member, nowUtc, evidence.get(session.memberId));
    member.avatar_url = await syncDiscordAvatar(member);
    const sanitized = sanitizeMember(member);
    const response = NextResponse.json({ authenticated: true, member: sanitized }, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
    renewForegroundCookie(request, response, session);
    return response;
  } catch (err: unknown) {
    const unavailable = err instanceof SessionUnavailableError;
    return NextResponse.json({ error: 'Could not verify your session. Try again.' }, {
      status: unavailable ? 503 : 500, headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
