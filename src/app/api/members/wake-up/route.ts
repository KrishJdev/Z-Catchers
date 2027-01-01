import { manualWakeOptions } from '@/lib/manualWake';
import { NextResponse } from 'next/server';
import {
  supabaseAdmin,
  Member,
  type SleepLog,
  updateMemberSafe,
  upsertSleepLog,
  getMemberSleepLogs,
  getMemberByIdSafe,
  setInMemorySleepLog,
  isSupabaseConfigured,
  isTestMemberFixture,
} from '@/lib/db';
import { DateTime } from 'luxon';
import { getRequestSessionMemberId, sanitizeMember } from '@/lib/auth';
import { authorizeProfileAction, checkStaffSleepVersion, staffCorrectionReason, staffIdentity, staffWriteError } from '@/lib/moderation';
import { checkCooldownPromotion, getNightScheduleDateTime, getSleepCycleDate, resolveActiveSleepCycleWindow } from '@/lib/sleepEngine';
import { toValidLuxonZone } from '@/lib/timezone';


const TIME_FORMAT_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_FORMAT_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * POST /api/members/wake-up
 * Allows members to log when they woke up either by tapping the instant button or entering manual time.
 * Supports:
 * - Mode 1: Instant Button ({ mode: 'button' } or empty body)
 * - Mode 2: Manual Time Entry ({ mode: 'manual', wokeUpTime: 'HH:mm', cycleDate?: 'YYYY-MM-DD' })
 * Calendar: review wakeDate + wokeUpTime, then submit manual with the chosen
 * cycleDate and wakeVersion. editCycle pins an existing correction to its night.
 */
export async function POST(request: Request) {
  try {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const { memberId: requestedMemberId, mode = 'button', wokeUpTime, wakeDate, expectedInBedAt } = body;
    const cycleDate = body.cycleDate;

    // Authentication:
    const sessionMemberId = await getRequestSessionMemberId(request);
    const targetMemberId = requestedMemberId || sessionMemberId;

    if (!targetMemberId) {
      return NextResponse.json(
        { error: 'Missing memberId and no active session found.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { data: rawMember, error: memberErr } = await getMemberByIdSafe(targetMemberId, { requireFresh: true });

    if (memberErr || !rawMember) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    const explicitStaffAction = body.staff_action === true;
    const staff = await authorizeProfileAction(request, rawMember, explicitStaffAction);
    if (staff instanceof Response) return staff;

    const guardedWake = expectedInBedAt !== undefined;
    const expectedCheckIn = typeof expectedInBedAt === 'string'
      ? DateTime.fromISO(expectedInBedAt, { zone: 'utc' })
      : null;
    if (guardedWake && (cycleDate != null || (expectedInBedAt !== null && !expectedCheckIn?.isValid))) {
      return NextResponse.json({ error: 'Provide the active check-in timestamp without a historical date.' }, { status: 400 });
    }

    const nowUtc = DateTime.utc();
    const member = checkCooldownPromotion(rawMember, nowUtc).activeMember;
    if (staff) {
      const stale = checkStaffSleepVersion(member, body.expected_updated_at);
      if (stale) return stale;
    }
    const sleeperZone = toValidLuxonZone(member.timezone);
    const sleeperNow = nowUtc.setZone(sleeperZone);

    const unavailable = () => NextResponse.json(
      { error: 'Wake logging is temporarily unavailable. Try again.' }, { status: 503 }
    );

    let datedWake: DateTime | undefined;
    let reviewedLog: SleepLog | null = null;
    let reviewedBed: string | null = null;
    if (wakeDate !== undefined || mode === 'review' || body.wakeVersion !== undefined) {
      if (staff || guardedWake || !['manual', 'review'].includes(mode) ||
          typeof wakeDate !== 'string' || !DATE_FORMAT_REGEX.test(wakeDate) ||
          typeof wokeUpTime !== 'string' || !TIME_FORMAT_REGEX.test(wokeUpTime)) {
        return NextResponse.json({ error: 'Choose a wake date and time.' }, { status: 400 });
      }
      datedWake = DateTime.fromISO(wakeDate + 'T' + wokeUpTime, { zone: sleeperZone });
      if (!datedWake.isValid || datedWake.toFormat('yyyy-MM-dd HH:mm') !== wakeDate + ' ' + wokeUpTime ||
          datedWake.getPossibleOffsets().length !== 1) {
        return NextResponse.json({ error: 'Choose a valid, unambiguous local time outside the clock change.' }, { status: 400 });
      }
      if (datedWake > sleeperNow) {
        return NextResponse.json({ error: 'It is ' + sleeperNow.toFormat('MMM d, h:mm a') +
          ' in ' + member.timezone + '. Choose an earlier wake time.' }, { status: 400 });
      }
      if (datedWake < sleeperNow.startOf('day').minus({ days: 7 })) {
        return NextResponse.json({ error: 'You can only edit nights within the last 7 days.' }, { status: 400 });
      }
      const start = datedWake.minus({ days: 2 }).toISODate()!;
      const logs = await getMemberSleepLogs(member.id, start, wakeDate);
      if (logs.error) return unavailable();
      const receipts = new Map<string, string>();
      if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
        const result = await supabaseAdmin.from('notification_logs').select('local_date,dispatched_at')
          .eq('member_id', member.id).eq('notification_type', 'IN_BED_EARLY')
          .gte('local_date', start).lte('local_date', wakeDate);
        if (result.error) return unavailable();
        for (const row of result.data ?? []) receipts.set(row.local_date, row.dispatched_at);
      }
      const { options, conflict } = manualWakeOptions(member, datedWake, sleeperNow,
        logs.data ?? [], receipts, body.editCycle);
      if (!options.length) return NextResponse.json({ error: conflict }, { status: 400 });
      if (mode === 'review') return NextResponse.json({ options });
      const choice = options.find(item => item.version === body.wakeVersion && item.cycle === cycleDate);
      if (!choice) return NextResponse.json({ error: 'Sleep details changed. Review the night again.' }, { status: 409 });
      reviewedBed = receipts.get(choice.cycle) ?? null;
      reviewedLog = logs.data?.find(row => row.cycle_date === choice.cycle) ?? null;
    }

    // 1. Resolve canonical active cycle date and check for open sleep session
    const canonicalCycle = resolveActiveSleepCycleWindow(member, nowUtc, Boolean(member.is_in_bed));
    let activeCycleDate = canonicalCycle.cycleAnchorDate;
    let matchedOpenLog: any = null;

    if (!datedWake) {
      // Check for an active open sleep session in sleep_logs across the last 2 days
      try {
        const twoDaysAgo = sleeperNow.minus({ days: 2 }).toISODate()!;
        const todayStr = sleeperNow.toISODate()!;
        const { data: recentLogs, error: recentLogsError } = await getMemberSleepLogs(member.id, twoDaysAgo, todayStr);
        if (recentLogsError) return unavailable();
        const openLogs = (recentLogs || []).filter((l) => (l.in_bed_at || l.in_bed_local_time) && !l.woke_up_at && !l.woke_up_local_time);
        if (openLogs.length > 0) {
          // Sort by cycle_date descending to get the most recent open session
          openLogs.sort((a, b) => b.cycle_date.localeCompare(a.cycle_date));
          const candidate = openLogs[0];
          const candidateDt = DateTime.fromISO(candidate.cycle_date, { zone: sleeperZone });
          const daysDiff = sleeperNow.startOf('day').diff(candidateDt.startOf('day'), 'days').days;
          if (daysDiff >= 0 && daysDiff <= 2) {
            activeCycleDate = candidate.cycle_date;
            matchedOpenLog = candidate;
          }
        }
      } catch (err) {
        return unavailable();
      }

      // Fallback: Check notification_logs if not matched via sleep_logs
      if (!matchedOpenLog) {
        let matchedCycleFromLookup = false;

        if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
          try {
            const { data: recentInBed, error: recentInBedError } = await supabaseAdmin
              .from('notification_logs')
              .select('local_date')
              .eq('member_id', member.id)
              .eq('notification_type', 'IN_BED_EARLY')
              .order('dispatched_at', { ascending: false })
              .limit(1);
            if (recentInBedError) return unavailable();

            if (recentInBed && recentInBed.length > 0 && recentInBed[0].local_date) {
              const candidateCycle = recentInBed[0].local_date;
              const candidateDt = DateTime.fromISO(candidateCycle, { zone: sleeperZone });
              const daysDiff = sleeperNow.startOf('day').diff(candidateDt.startOf('day'), 'days').days;
              if (daysDiff >= 0 && daysDiff <= 2) {
                const { data: wokeCheck, error: wokeCheckError } = await supabaseAdmin
                  .from('notification_logs')
                  .select('id')
                  .eq('member_id', member.id)
                  .eq('notification_type', 'WOKE_UP')
                  .eq('local_date', candidateCycle)
                  .limit(1);
                if (wokeCheckError) return unavailable();

                if (!wokeCheck || wokeCheck.length === 0) {
                  activeCycleDate = candidateCycle;
                  matchedCycleFromLookup = true;
                }
              }
            }
          } catch (err) {
            return unavailable();
          }
        }

        if (!matchedCycleFromLookup && member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date) {
          const candidateDt = DateTime.fromISO(member.last_notified_cycle_date, { zone: sleeperZone });
          const daysDiff = sleeperNow.startOf('day').diff(candidateDt.startOf('day'), 'days').days;
          if (daysDiff >= 0 && daysDiff <= 2) {
            activeCycleDate = member.last_notified_cycle_date;
            matchedCycleFromLookup = true;
          }
        }

        if (!matchedCycleFromLookup) {
          // Fallback: Use shared helper. If resolved cycle's bedtime is strictly in the future relative to now,
          // the member is waking up from yesterday night's sleep cycle rather than tonight's upcoming cycle.
          if (canonicalCycle.bedtimeTimestamp > sleeperNow) {
            activeCycleDate = sleeperNow.minus({ days: 1 }).startOf('day').toISODate()!;
          }
        }
      }

      if (guardedWake && member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date) {
        activeCycleDate = member.last_notified_cycle_date;
      }
    }

    // 2. Resolve target cycle date
    let targetCycleDate: string;

    if (cycleDate) {
      if (!DATE_FORMAT_REGEX.test(cycleDate)) {
        return NextResponse.json({ error: 'Invalid cycleDate format. Expected YYYY-MM-DD.' }, { status: 400 });
      }
      const requestedDate = DateTime.fromISO(cycleDate, { zone: sleeperZone });
      if (!requestedDate.isValid) {
        return NextResponse.json({ error: 'Invalid cycleDate value.' }, { status: 400 });
      }
      // Must not be in the future
      if (requestedDate.startOf('day') > sleeperNow.startOf('day')) {
        return NextResponse.json({ error: 'Cannot log wake-up for a future date.' }, { status: 400 });
      }
      // Must be within past 7 days
      const daysDiff = sleeperNow.startOf('day').diff(requestedDate.startOf('day'), 'days').days;
      if (daysDiff > 7) {
        return NextResponse.json({ error: 'Cannot log wake-up for cycles older than 7 days.' }, { status: 400 });
      }
      targetCycleDate = cycleDate;
    } else {
      targetCycleDate = activeCycleDate;
    }

    // Retrieve any existing sleep log for this member + cycleDate (reusing matchedOpenLog if cycle dates align)
    let existingLog =
      datedWake ? reviewedLog : matchedOpenLog && matchedOpenLog.cycle_date === targetCycleDate ? matchedOpenLog : null;
    if (!existingLog && !datedWake) {
      const { data: existingLogs, error: existingLogsError } = await getMemberSleepLogs(member.id, targetCycleDate, targetCycleDate);
      if (existingLogsError) return unavailable();
      existingLog = existingLogs && existingLogs.length > 0 ? existingLogs[0] : null;
    }

    // Check if check-in timestamp can be recovered from notification_logs if missing from sleep_logs
    let existingInBedAt = existingLog?.in_bed_at || reviewedBed;
    let existingInBedLocalTime = existingLog?.in_bed_local_time || null;

    if (!datedWake && !existingInBedAt && isSupabaseConfigured && !isTestMemberFixture(member.id)) {
      try {
        const { data: inBedNotifs, error: inBedNotifsError } = await supabaseAdmin
          .from('notification_logs')
          .select('dispatched_at')
          .eq('member_id', member.id)
          .eq('notification_type', 'IN_BED_EARLY')
          .eq('local_date', targetCycleDate)
          .order('dispatched_at', { ascending: false })
          .limit(1);
        if (inBedNotifsError) return unavailable();

        if (inBedNotifs && inBedNotifs.length > 0 && inBedNotifs[0].dispatched_at) {
          const inBedIso = inBedNotifs[0].dispatched_at;
          existingInBedAt = inBedIso;
          const inBedDt = DateTime.fromISO(inBedIso, { zone: sleeperZone });
          existingInBedLocalTime = inBedDt.toFormat('HH:mm');
        }
      } catch (err) {
        return unavailable();
      }
    }

    if (guardedWake) {
      existingInBedAt ??= member.in_bed_at ?? null;
      const actualCheckIn = existingInBedAt ? DateTime.fromISO(existingInBedAt, { zone: 'utc' }) : null;
      const hasCheckIn = Boolean(existingInBedAt || member.is_in_bed ||
        (member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date === targetCycleDate));
      if (!hasCheckIn || member.last_wake_cycle_date === targetCycleDate || existingLog?.woke_up_at ||
          (actualCheckIn?.toMillis() ?? null) !== (expectedCheckIn?.toMillis() ?? null)) {
        return NextResponse.json({ error: 'This check-in changed. Refresh and try again.' }, { status: 409 });
      }
      if (actualCheckIn && !existingInBedLocalTime) {
        existingInBedLocalTime = actualCheckIn.setZone(sleeperZone).toFormat('HH:mm');
      }
    }

    // Resolve target bedtime & wake time for the cycle using getNightScheduleDateTime
    const cycleDt = DateTime.fromISO(targetCycleDate, { zone: sleeperZone }).startOf('day');
    const nightSchedule = getNightScheduleDateTime(member, cycleDt);

    let inBedReferenceDt: DateTime | null = null;
    if (existingInBedAt) {
      inBedReferenceDt = DateTime.fromISO(existingInBedAt, { zone: sleeperZone });
    } else if (existingInBedLocalTime) {
      const [bH, bM] = existingInBedLocalTime.split(':').map(Number);
      const isPastMidnight = bH >= 0 && bH < 6;
      inBedReferenceDt = (isPastMidnight ? cycleDt.plus({ days: 1 }) : cycleDt).set({
        hour: bH,
        minute: bM,
        second: 0,
        millisecond: 0,
      });
    } else {
      inBedReferenceDt = nightSchedule.bedtimeDateTime;
    }

    let wokeUpUtcIso: string;
    let wokeUpLocalStr: string;
    let wakeSource: 'button' | 'manual';
    let wokeUpDateTime: DateTime;

    if (mode !== 'button' && mode !== 'manual') {
      return NextResponse.json({ error: 'Invalid wake-up mode.' }, { status: 400 });
    }

    if (mode === 'button' && cycleDate && cycleDate !== activeCycleDate) {
      return NextResponse.json(
        { error: 'Historical wake-up entries require manual mode with a specified wake time.' },
        { status: 400 }
      );
    }

    if (datedWake) {
      wokeUpDateTime = datedWake;
      wokeUpUtcIso = datedWake.toUTC().toISO()!;
      wokeUpLocalStr = wokeUpTime;
      wakeSource = 'manual';
    } else if (mode === 'manual') {
      if (!wokeUpTime || typeof wokeUpTime !== 'string' || !TIME_FORMAT_REGEX.test(wokeUpTime.trim())) {
        return NextResponse.json(
          { error: 'Invalid wokeUpTime. Please provide a 24-hour time in HH:mm format (e.g. 07:30).' },
          { status: 400 }
        );
      }
      const cleanTime = wokeUpTime.trim();
      const [wH, wM] = cleanTime.split(':').map(Number);

      // Evaluate candidate timestamps for manual wake time:
      // Candidate 1: Same day as cycle date (early evening sleep sessions)
      const candSameDay = cycleDt.set({ hour: wH, minute: wM, second: 0, millisecond: 0 });
      // Candidate 2: Next day morning/day (standard overnight sleep cycle)
      const candNextDay = cycleDt.plus({ days: 1 }).set({ hour: wH, minute: wM, second: 0, millisecond: 0 });
      // Candidate 3: Two days after cycle date (deep past-midnight bedtimes)
      const candDayAfter = cycleDt.plus({ days: 2 }).set({ hour: wH, minute: wM, second: 0, millisecond: 0 });

      const refBedtime = inBedReferenceDt || nightSchedule.bedtimeDateTime;
      const candidates = [candSameDay, candNextDay, candDayAfter];

      // Pick the first candidate chronologically after bedtime reference and not in the future
      const validCandidate = candidates.find((c) => refBedtime ? (c > refBedtime && c <= sleeperNow) : c <= sleeperNow);

      if (!validCandidate) {
        const anyFuture = candidates.some((c) => refBedtime ? (c > refBedtime && c > sleeperNow) : c > sleeperNow);
        if (anyFuture) {
          return NextResponse.json(
            { error: 'Wake-up time cannot be in the future.' },
            { status: 400 }
          );
        }
        if (refBedtime && candidates.every((c) => c <= refBedtime)) {
          return NextResponse.json(
            { error: 'Wake-up time must be after check-in bedtime.' },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: 'Wake-up time cannot be in the future.' },
          { status: 400 }
        );
      }

      wokeUpDateTime = validCandidate;
      wokeUpUtcIso = wokeUpDateTime.toUTC().toISO()!;
      wokeUpLocalStr = cleanTime;
      wakeSource = 'manual';
    } else {
      // Instant button mode: use exact current timestamp
      wokeUpDateTime = sleeperNow;
      wokeUpUtcIso = nowUtc.toISO()!;
      wokeUpLocalStr = sleeperNow.toFormat('HH:mm');
      wakeSource = 'button';
    }

    // Calculate sleep duration in minutes if inBedReferenceDt is available
    let durationMinutes: number | null = null;
    const refBedtime = inBedReferenceDt || nightSchedule.bedtimeDateTime;
    if ((!datedWake || existingInBedAt || existingInBedLocalTime) && refBedtime && wokeUpDateTime > refBedtime) {
      const rawDiff = wokeUpDateTime.diff(refBedtime, 'minutes').minutes;
      durationMinutes = Math.min(1440, Math.max(1, Math.round(rawDiff)));
    }

    const sleepEntry = {
      member_id: member.id,
      cycle_date: targetCycleDate,
      timezone: member.timezone,
      target_bedtime: existingLog?.target_bedtime || nightSchedule.bedtimeStr,
      target_wake_time: existingLog?.target_wake_time || nightSchedule.wakeTimeStr,
      in_bed_at: existingInBedAt || existingLog?.in_bed_at || null,
      in_bed_local_time: existingInBedLocalTime || existingLog?.in_bed_local_time || null,
      woke_up_at: wokeUpUtcIso,
      woke_up_local_time: wokeUpLocalStr,
      wake_source: wakeSource,
      duration_minutes: durationMinutes,
      status: existingLog?.status || 'on_time',
    };

    const formattedDuration = durationMinutes
      ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
      : null;

    // The correction RPC determines whether this is the active night under the member lock.
    const manualCorrection = mode === 'manual' && Boolean(cycleDate);
    let newerOpen = false;
    let activeStart: string | null = null;
    let updatedSleepLog;
    let updatedMember: Member | null;
    let isDurable;
    if (staff) {
      const reason = staffCorrectionReason(body.reason);
      if (reason instanceof Response) return reason;
      const { data, error } = await supabaseAdmin.rpc('moderate_sleep', {
        ...staffIdentity(staff), p_target_id: member.id, p_action: 'log_wake', p_cycle: targetCycleDate,
        p_now: nowUtc.toISO(), p_expected_updated_at: body.expected_updated_at, p_entry: { ...sleepEntry, staff_reason: reason },
        p_guarded: guardedWake,
        p_expected_in_bed_at: guardedWake ? expectedCheckIn?.toISO() ?? null : existingInBedAt,
        p_expected_sleep_updated_at: existingLog?.updated_at ?? null,
      });
      if (error || !data?.member || !data?.sleep_log) return staffWriteError(error);
      updatedSleepLog = data.sleep_log;
      updatedMember = data.member;
      isDurable = true;
      setInMemorySleepLog(updatedSleepLog);
    } else if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
      const { data, error } = manualCorrection
        ? await supabaseAdmin.rpc('correct_own_wake', {
            p_discord_id: member.discord_id, p_version: rawMember.updated_at,
            p_sleep_version: existingLog?.updated_at ?? null, p_entry: sleepEntry,
          })
        : await supabaseAdmin.rpc('complete_active_check_in', {
            p_discord_id: member.discord_id ?? null,
            p_expected_in_bed_at: guardedWake ? expectedCheckIn?.toISO() ?? null : existingInBedAt,
            p_entry: sleepEntry,
          });
      if (error?.code === 'PT409' || error?.code === 'PT403') {
        return NextResponse.json({ error: error.message }, { status: Number(error.code.slice(2)) });
      }
      if (error || !data?.member || !data?.sleep_log) {
        console.error('[wake-up] Guarded wake request failed:', error?.code);
        return NextResponse.json({ error: 'Wake logging is temporarily unavailable. Try again.' }, { status: 503 });
      }
      updatedSleepLog = data.sleep_log;
      updatedMember = data.member;
      newerOpen = data.newer_open === true;
      activeStart = data.active_start ?? null;
      isDurable = true;
      setInMemorySleepLog(updatedSleepLog);
    } else {
      if (!isTestMemberFixture(member.id)) return unavailable();
      const log = await upsertSleepLog(sleepEntry);
      ({ data: updatedSleepLog, isDurable } = log);
      if (!updatedSleepLog) {
        console.error('[wake-up] Error during sleep_logs upsert:', log.error);
        return NextResponse.json(
          { error: 'Failed to record sleep log.' },
          { status: 500 }
        );
      }

      // Update member record: update last_woke_up_at & last_wake_cycle_date only if newer
      const isNewerWake =
        !member.last_woke_up_at ||
        wokeUpDateTime >= DateTime.fromISO(member.last_woke_up_at, { zone: 'utc' });

      const memberUpdates: Record<string, any> = {
        updated_at: nowUtc.toISO(),
        is_in_bed: false,
        is_woke_up: true,
        in_bed_at: existingInBedAt || null,
      };

      if (isNewerWake) {
        memberUpdates.last_woke_up_at = wokeUpUtcIso;
        memberUpdates.last_wake_cycle_date = targetCycleDate;
      }

      if (member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date === targetCycleDate) {
        memberUpdates.last_notified_stage = null;
      }

      ({ data: updatedMember } = await updateMemberSafe(member.id, memberUpdates));
    }

    const responseMember = updatedMember ? sanitizeMember(updatedMember) : sanitizeMember(member);
    responseMember.is_in_bed = newerOpen;
    responseMember.is_woke_up = !newerOpen;
    responseMember.in_bed_at = newerOpen ? activeStart
      : responseMember.last_wake_cycle_date === targetCycleDate ? existingInBedAt : null;

    return NextResponse.json({
      success: true,
      message: formattedDuration
        ? `Good morning! Logged ${formattedDuration} of sleep.`
        : 'Good morning! Wake-up logged.',
      member: responseMember,
      sleep_log: updatedSleepLog,
      isDurable: Boolean(isDurable),
      duration_minutes: durationMinutes,
      formatted_duration: formattedDuration,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
