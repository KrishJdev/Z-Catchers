import { NextResponse } from 'next/server';
import {
  supabaseAdmin,
  Member,
  fetchAllNotificationLogs,
} from '@/lib/db';
import { calculateSleepStreak, getCurrentStrikeMonth, SHARED_CHECKIN_FRESHNESS_SECONDS } from '@/lib/sleepEngine';
import { sanitizeMember, getRequestSession, ownsDiscordProfile } from '@/lib/auth';
import { loadRosterSleepEvidence, resolveRosterSleep } from '@/lib/rosterSleep';
import {
  activeStrikeLog,
  resolveMemberStrikeCounts,
  getNightlyStrikeLogsBatch,
  getStrikeLogKey,
  getRecentEligibleStrikeLogsBatch,
  getMonthlyStrikeCountsBatch,
} from '@/lib/strikes';
import { DateTime } from 'luxon';
import { getOpenPunishmentCount, punishmentResponse } from '@/lib/punishments';
import { rosterStrikeLog, sharedRosterMember } from '@/lib/rosterPrivacy';


/**
 * GET: Fetch community roster with hydrated sleep states, streaks, assists, and strike statuses.
 * Uses batched queries for member strike logs and parallel count resolution.
 *
 * @param request - Incoming HTTP request with a current linked Discord session
 * @returns JSON response containing list of processed active members
 */
export async function GET(request: Request) {
  try {
    const session = await getRequestSession(request);
    if (!session) return punishmentResponse({ error: 'Sign in with Discord.' }, 401);
    const { data: members, error } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('is_active', true)
      .order('discord_username', { ascending: true });

    if (error) {
      return punishmentResponse({ error: 'The roster is currently unavailable.' }, 503);
    }

    const viewer = members?.find(member => ownsDiscordProfile(session, member));
    if (!viewer) return punishmentResponse({ error: 'Sign in with Discord.' }, 401);
    const openCount = getOpenPunishmentCount(viewer.id, session.discordId);
    const nowUtc = DateTime.utc();

    const twoDaysAgo = nowUtc.minus({ days: 2 }).toISODate()!;
    const sharedCheckinValidUntil = nowUtc.plus({ seconds: SHARED_CHECKIN_FRESHNESS_SECONDS }).toISO();
    const sleepEvidence = await loadRosterSleepEvidence(nowUtc);

    // Query recent nag assists for today's active count (paginated to avoid PostgREST row cap)
    const { data: nagLogs } = await fetchAllNotificationLogs<{ member_id: string; local_date: string }>(
      'member_id, local_date', q => q.like('notification_type', 'NAG_ASSIST:%')
        .gte('local_date', twoDaysAgo)
    );

    const nagAssistsByMemberAndDate = new Map<string, number>();
    for (const log of (nagLogs || [])) {
      const key = `${log.member_id}_${log.local_date}`;
      nagAssistsByMemberAndDate.set(key, (nagAssistsByMemberAndDate.get(key) || 0) + 1);
    }

    const memberItems = (members as Member[]).map(member => {
      const sleep = resolveRosterSleep(member, nowUtc, sleepEvidence.get(member.id));
      return {
        hydratedMember: sleep.member,
        localDateStr: sleep.cycleDate,
        streak_days: calculateSleepStreak(sleep.checkinDates, sleep.localNow),
        nag_assists_count: nagAssistsByMemberAndDate.get(`${member.id}_${sleep.cycleDate}`) || 0,
      };
    });

    // Batched resolution: query monthly logged strikes grouped by local member strike month, nightly logs for tonight, and recent strikes
    const membersByMonth = new Map<string, string[]>();
    for (const item of memberItems) {
      const localMonth = getCurrentStrikeMonth(item.hydratedMember, nowUtc);
      const list = membersByMonth.get(localMonth) || [];
      list.push(item.hydratedMember.id);
      membersByMonth.set(localMonth, list);
    }

    const monthlyStrikePromises = Array.from(membersByMonth.entries()).map(([month, ids]) =>
      getMonthlyStrikeCountsBatch(ids, month)
    );

    const [monthlyResults, strikeLogsMap, recentStrikesMap] = await Promise.all([
      Promise.all(monthlyStrikePromises),
      getNightlyStrikeLogsBatch(
        memberItems.map((item) => ({
          targetMemberId: item.hydratedMember.id,
          sleepCycleDate: item.localDateStr,
        }))
      ),
      getRecentEligibleStrikeLogsBatch(
        memberItems.map((item) => item.hydratedMember.id),
        nowUtc,
        new Map(memberItems.map((item) => [item.hydratedMember.id, item.hydratedMember]))
      ),
    ]);

    const monthlyStrikeCountsMap = new Map<string, { strikes: number; metastrikes: number }>();
    for (const batchMap of monthlyResults) {
      for (const [id, counts] of batchMap.entries()) {
        monthlyStrikeCountsMap.set(id, counts);
      }
    }

    const strikeInfos = await Promise.allSettled(
      memberItems.map((item) => {
        const monthly = monthlyStrikeCountsMap.get(item.hydratedMember.id);
        return resolveMemberStrikeCounts(item.hydratedMember, nowUtc, {
          readOnly: true,
          loggedStrikes: monthly?.strikes,
          loggedMetas: monthly?.metastrikes,
        });
      })
    );

    const viewerOpenCount = await openCount;
    const processedMembers: Member[] = memberItems.map((item, index) => {
      const result = strikeInfos[index];
      if (result.status === 'rejected') {
        console.error(`[members] Could not resolve strike counts for ${item.hydratedMember.id}:`, result.reason);
      }
      const strikeInfo = result.status === 'fulfilled' ? result.value : undefined;
      const logKey = getStrikeLogKey(item.hydratedMember.id, item.localDateStr);
      const isOwnProfile = viewer.id === item.hydratedMember.id;
      const tonightLog = rosterStrikeLog(activeStrikeLog(strikeLogsMap.get(logKey)));
      const is_metastrike_active = tonightLog?.record_type === 'metastrike';
      const convertibleLog = rosterStrikeLog(activeStrikeLog(recentStrikesMap.get(item.hydratedMember.id)));

      return {
        ...(isOwnProfile ? sanitizeMember(item.hydratedMember) : sharedRosterMember(item.hydratedMember)),
        streak_days: item.streak_days,
        nag_assists_count: item.nag_assists_count,
        nag_assists_cycle_date: item.localDateStr,
        strike_counts_unavailable: !strikeInfo,
        strikes_used: strikeInfo?.strikes_used,
        strikes_count: strikeInfo?.strikes_used,
        metastrikes_used: strikeInfo?.metastrikes_used,
        metastrikes_count: strikeInfo?.metastrikes_used,
        strike_cycle_month: strikeInfo?.strike_cycle_month,
        is_metastrike_active,
        ...(!isOwnProfile && item.hydratedMember.is_in_bed && sharedCheckinValidUntil && {
          shared_checkin_cycle_date: item.localDateStr,
          shared_checkin_valid_until: sharedCheckinValidUntil,
        }),
        ...(isOwnProfile && {
          tonight_strike_log: tonightLog,
          convertible_strike_log: convertibleLog,
          open_punishment_count: viewerOpenCount,
        }),
      };
    });

    return punishmentResponse({ members: processedMembers, viewerId: viewer.id });
  } catch {
    return punishmentResponse({ error: 'The roster is currently unavailable.' }, 503);
  }
}

/**
 * POST: Member registration via /api/members (Deprecated).
 * Superseded by Discord OAuth profile claim & onboarding (/api/auth/claim-profile).
 *
 * @returns 410 Gone response instructing clients to authenticate via Discord OAuth
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        'Registration via /api/members has been deprecated in favor of Discord OAuth onboarding. Please connect your Discord account via /api/auth/discord or /join.',
      deprecated: true,
      auth_url: '/api/auth/discord',
    },
    { status: 410 }
  );
}
