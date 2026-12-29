import { DateTime } from 'luxon';
import type { Member } from './db';
import { checkCooldownPromotion, resolveActiveSleepCycleWindow, toValidLuxonZone } from './sleepEngine';

type Shortcut = { expectedMemberId: string; expectedUpdatedAt: string } & (
  { action: 'in-bed' } | { action: 'wake-up'; mode: 'button'; expectedInBedAt: string }
);

export function isSleepShortcut(value: unknown): value is Shortcut {
  if (!value || typeof value !== 'object') return false;
  const body = value as Record<string, unknown>;
  const count = Object.keys(body).length;
  if (typeof body.expectedMemberId !== 'string' || !body.expectedMemberId ||
      typeof body.expectedUpdatedAt !== 'string' || !DateTime.fromISO(body.expectedUpdatedAt).isValid) return false;
  if (body.action === 'in-bed') return count === 3;
  return body.action === 'wake-up' && count === 5 && body.mode === 'button' &&
    typeof body.expectedInBedAt === 'string' && DateTime.fromISO(body.expectedInBedAt).isValid;
}

export function quickSleepEntry(raw: Member, body: Shortcut, now = DateTime.utc()) {
  const member = checkCooldownPromotion(raw, now).activeMember;
  const zone = toValidLuxonZone(member.timezone);
  const wake = body.action === 'wake-up';
  const start = wake ? DateTime.fromISO(body.expectedInBedAt, { zone }) : now.setZone(zone);
  const cycle = resolveActiveSleepCycleWindow({ ...member, in_bed_at: start.toUTC().toISO() }, now, wake);
  if (start < cycle.startTimestamp || start >= cycle.wakeTimestamp || (wake && start >= now)) return null;
  return {
    member_id: member.id,
    cycle_date: cycle.cycleAnchorDate,
    timezone: zone,
    target_bedtime: cycle.activeBedtimeLocal,
    target_wake_time: cycle.activeWakeTimeLocal,
    in_bed_at: wake ? body.expectedInBedAt : now.toISO(),
    in_bed_local_time: start.toFormat('HH:mm'),
    status: start.diff(cycle.bedtimeTimestamp, 'minutes').minutes > 5 ? 'late' : 'on_time',
    ...(wake && {
      woke_up_at: now.toISO(),
      woke_up_local_time: now.setZone(zone).toFormat('HH:mm'),
      wake_source: 'button',
      duration_minutes: Math.min(1440, Math.max(1, Math.round(now.diff(start, 'minutes').minutes))),
    }),
  };
}
