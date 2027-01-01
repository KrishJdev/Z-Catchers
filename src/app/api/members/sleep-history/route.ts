import { apiError } from '@/lib/errorMessages';
import { getRequestSession, ownsDiscordProfile } from '@/lib/auth';
import { punishmentResponse } from '@/lib/punishments';
import { MemberNotFoundError, isSupabaseConfigured, isTestMemberFixture, supabaseAdmin, getMemberSleepLogs, SleepLog, getMemberByIdSafe } from '@/lib/db';
import { DateTime } from 'luxon';
import { toValidLuxonZone } from '@/lib/timezone';
import { isDemoSeedMember, generateDemoSleepLogs } from '@/lib/demoSeed';
import { calculateSleepStreak, checkCooldownPromotion, computeMemberState, getMemberCalendarDate, resolveActiveSleepCycleWindow, getScheduleForDay } from '@/lib/sleepEngine';
import { resolveMemberStrikeCounts } from '@/lib/strikes';

function historyErrorResponse(code: 'UNAUTHORIZED' | 'MEMBER_REQUIRED' | 'MEMBER_UNAVAILABLE' |
  'INVALID_MONTH' | 'HISTORY_UNAVAILABLE') {
  const { body, status } = apiError({ code });
  return punishmentResponse(body, status);
}

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Calculates average bedtime ("HH:mm") circular across midnight.
 */
function calculateAverageTime(times: string[], anchorAtNoon = false): string | null {
  if (times.length === 0) return null;

  let totalMinutes = 0;
  for (const time of times) {
    const [h, m] = time.split(':').map(Number);
    let mins = h * 60 + m;
    if (anchorAtNoon) {
      // Offset relative to midnight: >= 12:00 is negative minutes until midnight
      if (mins >= 720) {
        mins -= 1440;
      }
    }
    totalMinutes += mins;
  }

  let avgMinutes = Math.round(totalMinutes / times.length);
  if (anchorAtNoon && avgMinutes < 0) {
    avgMinutes += 1440;
  }
  avgMinutes = (avgMinutes + 1440) % 1440;

  const avgH = Math.floor(avgMinutes / 60);
  const avgM = avgMinutes % 60;
  return `${String(avgH).padStart(2, '0')}:${String(avgM).padStart(2, '0')}`;
}

/**
 * GET /api/members/sleep-history
 * Query Parameters:
 * - memberId (required): Target member UUID/ID
 * - month (optional): "YYYY-MM" target month (defaults to current month in member's timezone)
 */
export async function GET(request: Request) {
  try {
    const session = await getRequestSession(request);
    if (!session) return historyErrorResponse('UNAUTHORIZED');
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const monthParam = searchParams.get('month');

    if (!memberId) {
      return historyErrorResponse('MEMBER_REQUIRED');
    }

    // Fetch target member
    const { data: rawMember, error: memberErr } = await getMemberByIdSafe(memberId, { requireFresh: true });

    if (memberErr && !(memberErr instanceof MemberNotFoundError)) return historyErrorResponse('HISTORY_UNAVAILABLE');
    if (!rawMember?.is_active) {
      return historyErrorResponse('MEMBER_UNAVAILABLE');
    }

    const isOwnProfile = ownsDiscordProfile(session, rawMember);
    const nowUtc = DateTime.utc();
    const member = checkCooldownPromotion(rawMember, nowUtc).activeMember;
    const memberTz = toValidLuxonZone(member.timezone);
    const { localNow: nowLocal, month: localMonth } = getMemberCalendarDate(member.timezone, nowUtc);

    const targetMonth = monthParam ? monthParam.trim() : localMonth;
    const monthStart = DateTime.fromISO(`${targetMonth}-01`, { zone: 'utc' });
    if (!MONTH_REGEX.test(targetMonth) || !monthStart.isValid || monthStart.year === 0) {
      return historyErrorResponse('INVALID_MONTH');
    }

    const startCycleDate = `${targetMonth}-01`;
    const endCycleDate = monthStart.endOf('month').toFormat('yyyy-MM-dd');

    // Fetch sleep logs for target month
    let { data: sleepLogs, error: historyError } = await getMemberSleepLogs(member.id, startCycleDate, endCycleDate);

    const unavailable = () => historyErrorResponse('HISTORY_UNAVAILABLE');
    if (historyError) return unavailable();

    // Older clients could commit a receipt without a sleep row. Never write on a history read.
    if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
      const { data: receipts, error } = await supabaseAdmin.from('notification_logs')
        .select('local_date, notification_type, dispatched_at').eq('member_id', member.id)
        .in('notification_type', ['IN_BED_EARLY', 'WOKE_UP'])
        .gte('local_date', startCycleDate).lte('local_date', endCycleDate);
      if (error || !receipts) return unavailable();
      const wakes = new Set(receipts.filter(r => r.notification_type === 'WOKE_UP').map(r => r.local_date));
      for (const receipt of receipts) {
        const date = receipt.local_date;
        if (receipt.notification_type !== 'IN_BED_EARLY' || wakes.has(date) ||
            member.last_wake_cycle_date === date || sleepLogs.some(log => log.cycle_date === date)) continue;
        const bedtime = DateTime.fromISO(receipt.dispatched_at, { zone: memberTz });
        if (!bedtime.isValid) continue;
        const day = getScheduleForDay(member, DateTime.fromISO(date, { zone: memberTz }));
        sleepLogs.push({
          member_id: member.id, cycle_date: date, timezone: member.timezone,
          in_bed_at: receipt.dispatched_at, in_bed_local_time: bedtime.toFormat('HH:mm'),
          target_bedtime: day.bedtime, target_wake_time: day.wake_time,
          woke_up_at: null, woke_up_local_time: null, duration_minutes: null, wake_source: null,
          status: resolveActiveSleepCycleWindow(member, bedtime.toUTC(), true).diffMinutes > 5 ? 'late' : 'on_time',
        });
      }
    }

    // If no sleep logs exist and this is a demo seed member, auto-populate with realistic demo history
    if ((!sleepLogs || sleepLogs.length === 0) && isDemoSeedMember(member)) {
      const generated = generateDemoSleepLogs(member.id, member.timezone, member.weekly_schedule, 30);
      for (const log of generated) {
        if (log.cycle_date >= startCycleDate && log.cycle_date <= endCycleDate) {
          sleepLogs.push(log);
        }
      }
    }

    // Fetch strikes and metastrikes for this member in the given month to merge
    try {
      const { data: strikeRows } = await supabaseAdmin
        .from('nightly_strike_logs')
        .select('sleep_cycle_date, record_type')
        .eq('target_member_id', member.id)
        .gte('sleep_cycle_date', startCycleDate)
        .lte('sleep_cycle_date', endCycleDate);

      if (strikeRows && strikeRows.length > 0) {
        const logMap = new Map<string, SleepLog>();
        for (const log of sleepLogs) {
          logMap.set(log.cycle_date, { ...log });
        }

        for (const strike of strikeRows) {
          if (strike.record_type === 'pending_vote') continue;
          const date = strike.sleep_cycle_date;
          const existing = logMap.get(date);
          const strikeStatus: SleepLog['status'] =
            strike.record_type === 'metastrike' ? 'metastrike' : 'missed';

          if (existing) {
            existing.status = strikeStatus;
            logMap.set(date, existing);
          } else {
            const dateDt = DateTime.fromISO(date, { zone: memberTz }).startOf('day');
            const daySched = getScheduleForDay(member, dateDt);
            logMap.set(date, {
              member_id: member.id,
              cycle_date: date,
              timezone: member.timezone,
              target_bedtime: daySched.bedtime,
              target_wake_time: daySched.wake_time,
              in_bed_at: null,
              in_bed_local_time: null,
              woke_up_at: null,
              woke_up_local_time: null,
              wake_source: null,
              duration_minutes: null,
              status: strikeStatus,
            });
          }
        }
        sleepLogs = Array.from(logMap.values());
      }
    } catch (strikeErr) {
      console.warn('[sleep-history] Failed to merge nightly_strike_logs:', strikeErr);
    }

    // Sort logs chronologically
    sleepLogs.sort((a, b) => a.cycle_date.localeCompare(b.cycle_date));

    // Calculate monthly summary statistics
    const loggedNights = sleepLogs.filter(
      (l) => l.in_bed_local_time || l.woke_up_local_time || l.duration_minutes !== null
    );
    const totalLoggedNights = loggedNights.length;

    const durations = sleepLogs
      .filter((l) => typeof l.duration_minutes === 'number' && l.duration_minutes > 0)
      .map((l) => l.duration_minutes as number);

    const avgDurationMinutes =
      durations.length > 0
        ? Math.round(durations.reduce((sum, d) => sum + d, 0) / durations.length)
        : null;

    const bedtimes = sleepLogs
      .filter((l) => l.in_bed_local_time)
      .map((l) => l.in_bed_local_time as string);

    const wakeTimes = sleepLogs
      .filter((l) => l.woke_up_local_time)
      .map((l) => l.woke_up_local_time as string);

    const avgBedtime = calculateAverageTime(bedtimes, true) || member.bedtime_local;
    const avgWakeTime = calculateAverageTime(wakeTimes, false) || member.wake_time_local;

    const accountableNights = sleepLogs.filter(
      (l) => l.status === 'on_time' || l.status === 'late' || l.status === 'missed'
    );
    const onTimeCount = accountableNights.filter((l) => l.status === 'on_time').length;
    const onTimePercentage =
      accountableNights.length > 0 ? Math.round((onTimeCount / accountableNights.length) * 100) : 100;

    // Fetch streak days
    const { data: checkinRows } = await supabaseAdmin
      .from('notification_logs')
      .select('local_date')
      .eq('member_id', member.id)
      .eq('notification_type', 'IN_BED_EARLY')
      .order('local_date', { ascending: false })
      .limit(60);

    const checkinDates = (checkinRows || []).map((l: { local_date: string }) => l.local_date);
    const streakDays = calculateSleepStreak(checkinDates, nowLocal);
    const strikeCounts = await resolveMemberStrikeCounts(member, nowUtc, { readOnly: true });
    const activeWindow = resolveActiveSleepCycleWindow(member, nowUtc, Boolean(member.is_in_bed));
    const { bucket } = computeMemberState(member, member.timezone, nowUtc);

    return punishmentResponse({
      member: {
        id: member.id,
        name: member.discord_username,
        discord_handle: member.discord_handle,
        avatar: member.avatar_url,
        timezone: member.timezone,
        bedtime: member.bedtime_local,
        wake_time: member.wake_time_local,
        current_streak: streakDays,
        weekly_schedule: member.weekly_schedule,
        weekend_bedtime_local: member.weekend_bedtime_local,
        weekend_wake_time_local: member.weekend_wake_time_local,
        active_cycle_date: activeWindow.cycleAnchorDate,
        active_day_key: activeWindow.dayKey,
        active_bedtime_local: activeWindow.activeBedtimeLocal,
        active_wake_time_local: activeWindow.activeWakeTimeLocal,
        journal_url: member.journal_url,
        role: member.role,
        is_in_bed: member.is_in_bed,
        is_woke_up: member.is_woke_up,
        sleep_bucket: bucket,
        strikes_used: strikeCounts.strikes_used,
        strikes_count: strikeCounts.strikes_used,
        metastrikes_used: strikeCounts.metastrikes_used,
        metastrikes_count: strikeCounts.metastrikes_used,
        strike_cycle_month: strikeCounts.strike_cycle_month,
      },
      month: targetMonth,
      logs: sleepLogs.map((l) => ({
        cycle_date: l.cycle_date,
        ...(isOwnProfile && {
          in_bed_at: l.in_bed_at,
          woke_up_at: l.woke_up_at,
          in_bed_local_time: l.in_bed_local_time,
          woke_up_local_time: l.woke_up_local_time,
          target_bedtime: l.target_bedtime,
          target_wake_time: l.target_wake_time,
          duration_minutes: l.duration_minutes,
          wake_source: l.wake_source,
        }),
        status: l.status,
      })),
      ...(isOwnProfile && {
        summary: { totalLoggedNights, avgDurationMinutes, avgBedtime, avgWakeTime, onTimePercentage },
      }),
    });
  } catch {
    return historyErrorResponse('HISTORY_UNAVAILABLE');
  }
}
