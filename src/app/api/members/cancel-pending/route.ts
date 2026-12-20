import { NextResponse } from 'next/server';
import {
  supabaseAdmin,
  Member,
  updateMemberSafe,
  removeInMemorySleepLog,
  isSupabaseConfigured,
  isTestMemberFixture,
} from '@/lib/db';
import { sanitizeMember } from '@/lib/auth';
import { isPendingScheduleSnapshot, pendingScheduleSnapshot } from '@/lib/pendingSchedule';
import { authorizeProfileAction, cancelOwnSleepCheckIn, checkStaffSleepVersion, staffCorrectionReason, staffIdentity, staffWriteError } from '@/lib/moderation';
import { calculateSleepStreak, checkCooldownPromotion, resolveActiveSleepCycleWindow } from '@/lib/sleepEngine';
import { toValidLuxonZone } from '@/lib/timezone';
import { DateTime } from 'luxon';

/**
 * POST: Cancel a member's pending schedule changes during the 48-hour cooldown window,
 * or cancel an active pending/in-bed check-in state.
 * Requires the linked Discord session or an authorized staff session.
 *
 * @param request - Incoming HTTP request with member_id
 * @returns JSON response confirming cancellation of pending changes
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { member_id, memberId, action, type } = body;
    const targetMemberId = member_id || memberId;

    if (!targetMemberId) {
      return NextResponse.json({ error: 'Missing member_id' }, { status: 400 });
    }

    const { data: memberData, error: fetchError } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('id', targetMemberId)
      .single();

    if (fetchError || !memberData) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    const member = memberData as Member;
    const explicitStaffAction = body.staff_action === true;
    const staff = await authorizeProfileAction(request, member, explicitStaffAction);
    if (staff instanceof Response) return staff;

    const nowUtc = DateTime.utc();
    const { activeMember } = checkCooldownPromotion(member, nowUtc);
    const sleeperNow = nowUtc.setZone(toValidLuxonZone(activeMember.timezone));
    const activeCycle = resolveActiveSleepCycleWindow(activeMember, nowUtc, true);
    const localDate =
      member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date
        ? member.last_notified_cycle_date
        : activeCycle.cycleAnchorDate;

    const isScheduleOnly = action === 'schedule' || type === 'schedule';

    const isCancelInBedRequested =
      !isScheduleOnly &&
      (action === 'in_bed' ||
        action === 'cancel_in_bed' ||
        action === 'cancel' ||
        type === 'in_bed');

    // Only cancel active in-bed check-in session when an explicit in-bed cancellation was requested.
    // Requests that omit action/type retain schedule-only cancellation behavior and preserve active check-in/sleep data.
    const shouldCancelInBed = isCancelInBedRequested;
    const reviewedPending = isPendingScheduleSnapshot(body.expected_pending) ? body.expected_pending : null;
    if (body.expected_pending === undefined && member.pending_effective_at) {
      return NextResponse.json({ error: 'Reload the page, review the pending schedule, and try again.' }, { status: 409 });
    }
    if (!reviewedPending && (body.expected_pending != null || member.pending_effective_at)) {
      return NextResponse.json({ error: 'The pending schedule changed. Refresh and review it again.' }, { status: 409 });
    }
    if (staff && shouldCancelInBed) {
      const stale = checkStaffSleepVersion(member, body.expected_updated_at);
      if (stale) return stale;
    }
    const pending = pendingScheduleSnapshot(reviewedPending ?? member);
    if (!shouldCancelInBed && !pending.pending_effective_at && !member.pending_effective_at) {
      return NextResponse.json({ success: true, message: 'There is no pending schedule change.', member: sanitizeMember(activeMember) });
    }

    const updateFields: Record<string, unknown> = {
      pending_bedtime_local: null,
      pending_wake_time_local: null,
      pending_timezone: null,
      pending_weekend_bedtime_local: null,
      pending_weekend_wake_time_local: null,
      pending_weekly_schedule: null,
      pending_effective_at: null,
      updated_at: nowUtc.toISO() as string,
    };

    if (shouldCancelInBed) {
      updateFields.is_in_bed = false;
      updateFields.in_bed_at = null;
      updateFields.is_woke_up = false;
      if (member.last_notified_stage === 'IN_BED_EARLY' || member.last_notified_cycle_date === localDate) {
        updateFields.last_notified_stage = null;
        updateFields.last_notified_cycle_date = null;
      }
      if (member.last_wake_cycle_date === localDate) {
        updateFields.last_wake_cycle_date = null;
        updateFields.last_woke_up_at = null;
      }
    }

    let updatedMember: Member;
    if (staff) {
      const identity = staffIdentity(staff);
      const reason = shouldCancelInBed ? staffCorrectionReason(body.reason) : null;
      if (reason instanceof Response) return reason;
      const { data, error } = shouldCancelInBed
        ? await supabaseAdmin.rpc('moderate_cancel_pending_check_in', {
            ...identity, p_target_id: member.id, p_cycle: localDate,
            p_now: nowUtc.toISO(), p_expected_updated_at: body.expected_updated_at, p_expected_pending: pending, p_reason: reason,
          })
        : await supabaseAdmin.rpc('moderate_roster_member', {
            ...identity, p_target_id: member.id, p_action: 'cancel_cooldown',
            p_expected_pending: pending,
          });
      if (error || !data) return staffWriteError(error);
      if (shouldCancelInBed) removeInMemorySleepLog(member.id, localDate);
      updatedMember = shouldCancelInBed ? { ...data.member, is_in_bed: false, is_woke_up: false } : data;
    } else if (isSupabaseConfigured && !isTestMemberFixture(member.id) && shouldCancelInBed &&
      !pending.pending_effective_at && !member.pending_effective_at) {
      // This request reviewed an empty queue. A sleep-only cancellation leaves any newer request alone.
      const result = await cancelOwnSleepCheckIn(member, localDate, false);
      if (result instanceof Response) return result;
      updatedMember = result;
    } else if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
      const { data, error } = await supabaseAdmin.rpc('cancel_own_pending_schedule', {
        p_member_id: member.id, p_discord_id: member.discord_id, p_expected_pending: pending,
        p_cycle: shouldCancelInBed ? localDate : null, p_expected_updated_at: member.updated_at,
      });
      if (error?.code === 'PT403' || error?.code === 'PT409') return staffWriteError(error);
      if (error || !data) return NextResponse.json({ error: 'Failed to cancel pending change.' }, { status: 500 });
      if (shouldCancelInBed) removeInMemorySleepLog(member.id, localDate);
      updatedMember = shouldCancelInBed ? { ...data, is_in_bed: false, in_bed_at: null, is_woke_up: false } : data;
    } else {
      const due = activeMember !== member;
      if (JSON.stringify(pendingScheduleSnapshot(member)) !== JSON.stringify(pending) || (due && !shouldCancelInBed)) {
        return NextResponse.json({ error: 'The pending schedule changed. Refresh and review it again.' }, { status: 409 });
      }
      if (due) {
        for (const field of Object.keys(pending)) delete updateFields[field];
      }
      const { data, error } = await updateMemberSafe(targetMemberId, updateFields, {
        conditions: { is_active: true, discord_id: member.discord_id, updated_at: member.updated_at },
      });
      if (error || !data) {
        return NextResponse.json({ error: error?.message || 'The pending schedule changed. Refresh and try again.' },
          { status: error ? 500 : 409 });
      }
      updatedMember = data;
      if (shouldCancelInBed) removeInMemorySleepLog(member.id, localDate);
    }

    // Recalculate streak
    let checkinDates: string[] = [];
    if (isSupabaseConfigured && !isTestMemberFixture(member.id)) {
      const { data: logs } = await supabaseAdmin
        .from('notification_logs')
        .select('local_date')
        .eq('member_id', member.id)
        .eq('notification_type', 'IN_BED_EARLY')
        .order('local_date', { ascending: false })
        .limit(60);

      checkinDates = (logs || []).map((l: { local_date: string }) => l.local_date);
    }
    const streakDays = calculateSleepStreak(checkinDates, sleeperNow);

    const cancelledSchedule = Boolean(member.pending_effective_at && !updatedMember.pending_effective_at);
    const message = cancelledSchedule && shouldCancelInBed
      ? 'Pending schedule and check-in cancelled.'
      : cancelledSchedule
      ? 'Pending schedule change cancelled. Existing schedule remains active.'
      : 'Check-in cancelled.';

    const resolvedIsInBed = Boolean(updatedMember.is_in_bed);
    const resolvedIsWokeUp = Boolean(updatedMember.is_woke_up);

    return NextResponse.json({
      success: true,
      message,
      member: sanitizeMember({
        ...checkCooldownPromotion(updatedMember, nowUtc).activeMember,
        streak_days: streakDays,
        is_in_bed: resolvedIsInBed,
        is_woke_up: resolvedIsWokeUp,
      }),
      streak_days: streakDays,
      is_in_bed: resolvedIsInBed,
      is_woke_up: resolvedIsWokeUp,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
