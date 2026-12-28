import { DateTime } from 'luxon';
import { isSupabaseConfigured, isTestMemberFixture, fetchAllNotificationLogs, fetchAllRows, getInMemorySleepLogs, hydrateMemberWeekendHours, type Member } from '@/lib/db';
import { checkCooldownPromotion, getSleepCycleDate } from '@/lib/sleepEngine';
import { toValidLuxonZone } from '@/lib/timezone';

type SleepEvidence = {
  checkins: Set<string>;
  inBedAt: Map<string, string>;
  wakeDates: Set<string>;
};

type CheckinReceipt = { member_id: string; local_date: string; dispatched_at?: string };
type DurableCheckin = { member_id: string; cycle_date: string; in_bed_at?: string | null; woke_up_at?: string | null };

function emptySleepEvidence(): SleepEvidence {
  return { checkins: new Set(), inBedAt: new Map(), wakeDates: new Set() };
}

/** Load the same cycle evidence in bulk for the roster or for one assist target. */
export async function loadRosterSleepEvidence(now: DateTime, memberId?: string) {
  const recent = now.minus({ days: 2 }).toISODate()!;
  const historyStart = memberId ? recent : now.minus({ days: 60 }).toISODate()!;
  const [checkins, wakes, durable] = await Promise.all([
    fetchAllNotificationLogs<CheckinReceipt>('member_id, local_date, dispatched_at', query => {
      const receipts = query.eq('notification_type', 'IN_BED_EARLY').gte('local_date', historyStart);
      return memberId ? receipts.eq('member_id', memberId) : receipts;
    }),
    fetchAllNotificationLogs<CheckinReceipt>('member_id, local_date', query => {
      const receipts = query.eq('notification_type', 'WOKE_UP').gte('local_date', recent);
      return memberId ? receipts.eq('member_id', memberId) : receipts;
    }),
    fetchAllRows<DurableCheckin>('sleep_logs', 'member_id, cycle_date, in_bed_at, woke_up_at', query => {
      const logs = query.gte('cycle_date', recent).not('in_bed_at', 'is', null);
      return memberId ? logs.eq('member_id', memberId) : logs;
    }),
  ]);
  // A write must not guess the cycle when current evidence could not be loaded.
  const readError = checkins.error || wakes.error || durable.error;
  if (memberId && readError) throw readError;

  const byMember = new Map<string, SleepEvidence>();
  const evidenceFor = (id: string) => {
    let evidence = byMember.get(id);
    if (!evidence) {
      evidence = emptySleepEvidence();
      byMember.set(id, evidence);
    }
    return evidence;
  };

  for (const log of checkins.data) {
    const evidence = evidenceFor(log.member_id);
    evidence.checkins.add(log.local_date);
    if (log.dispatched_at) evidence.inBedAt.set(log.local_date, log.dispatched_at);
  }
  for (const log of wakes.data) evidenceFor(log.member_id).wakeDates.add(log.local_date);
  for (const log of durable.data) {
    const evidence = evidenceFor(log.member_id);
    if (log.in_bed_at) evidence.inBedAt.set(log.cycle_date, log.in_bed_at);
    if (log.woke_up_at) evidence.wakeDates.add(log.cycle_date);
  }
  for (const log of getInMemorySleepLogs(memberId)) {
    if (isSupabaseConfigured && !isTestMemberFixture(log.member_id)) continue;
    const evidence = evidenceFor(log.member_id);
    if (log.in_bed_at && !evidence.inBedAt.has(log.cycle_date)) {
      evidence.inBedAt.set(log.cycle_date, log.in_bed_at);
    }
  }

  return byMember;
}

export function resolveRosterSleep(rawMember: Member, now: DateTime<true>, evidence = emptySleepEvidence()) {
  const member = hydrateMemberWeekendHours(checkCooldownPromotion(rawMember, now).activeMember);
  const localNow = now.setZone(toValidLuxonZone(member.timezone));
  const yesterday = localNow.minus({ days: 1 }).toISODate()!;
  const hasOpenYesterdayCheckin = (evidence.checkins.has(yesterday) || evidence.inBedAt.has(yesterday)) &&
    !evidence.wakeDates.has(yesterday) && member.last_wake_cycle_date !== yesterday;
  const couldBeInBed = hasOpenYesterdayCheckin || Boolean(member.is_in_bed);
  const candidateDate = hasOpenYesterdayCheckin ? yesterday : localNow.toISODate()!;
  if (couldBeInBed) member.in_bed_at = evidence.inBedAt.get(candidateDate) || member.in_bed_at || null;

  const cycleDate = getSleepCycleDate(member, now, couldBeInBed);
  const wokeUp = evidence.wakeDates.has(cycleDate) || member.last_wake_cycle_date === cycleDate;
  const inBedAt = member.in_bed_at ? DateTime.fromISO(member.in_bed_at, { zone: 'utc' }) : null;
  const hasCheckin = evidence.checkins.has(cycleDate) || evidence.inBedAt.has(cycleDate) ||
    (member.last_notified_stage === 'IN_BED_EARLY' && member.last_notified_cycle_date === cycleDate) ||
    Boolean(inBedAt?.isValid && getSleepCycleDate(member, inBedAt, true) === cycleDate) ||
    (Boolean(member.is_in_bed) && !member.in_bed_at && !member.last_notified_cycle_date);
  const inBed = hasCheckin && !wokeUp;

  return {
    cycleDate,
    localNow,
    checkinDates: [...evidence.checkins],
    member: {
      ...member,
      is_in_bed: inBed,
      is_woke_up: wokeUp,
      in_bed_at: inBed ? evidence.inBedAt.get(cycleDate) || member.in_bed_at || null : null,
      last_wake_cycle_date: member.last_wake_cycle_date || (wokeUp ? cycleDate : null),
    },
  };
}
