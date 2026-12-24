import type { Member } from '@/lib/db';
import { DateTime } from 'luxon';

export function pendingScheduleSnapshot(member: Pick<Member, 'pending_effective_at' | 'pending_bedtime_local' |
  'pending_wake_time_local' | 'pending_timezone' | 'pending_weekend_bedtime_local' |
  'pending_weekend_wake_time_local' | 'pending_weekly_schedule'>) {
  return {
    pending_effective_at: member.pending_effective_at ?? null,
    pending_bedtime_local: member.pending_bedtime_local ?? null,
    pending_wake_time_local: member.pending_wake_time_local ?? null,
    pending_timezone: member.pending_timezone ?? null,
    pending_weekend_bedtime_local: member.pending_weekend_bedtime_local ?? null,
    pending_weekend_wake_time_local: member.pending_weekend_wake_time_local ?? null,
    pending_weekly_schedule: member.pending_weekly_schedule ?? null,
  };
}

type PendingScheduleSnapshot = ReturnType<typeof pendingScheduleSnapshot>;

export function isPendingScheduleSnapshot(value: unknown): value is PendingScheduleSnapshot {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const pending = value as PendingScheduleSnapshot;
  return ['pending_bedtime_local', 'pending_wake_time_local', 'pending_timezone',
    'pending_weekend_bedtime_local', 'pending_weekend_wake_time_local'].every(key => {
      const field = pending[key as keyof PendingScheduleSnapshot];
      return field === null || typeof field === 'string';
    }) && (pending.pending_effective_at === null ||
      (typeof pending.pending_effective_at === 'string' && DateTime.fromISO(pending.pending_effective_at).isValid))
    && (pending.pending_weekly_schedule === null || (Boolean(pending.pending_weekly_schedule) &&
      typeof pending.pending_weekly_schedule === 'object' && !Array.isArray(pending.pending_weekly_schedule)));
}
