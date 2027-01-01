import { DateTime } from 'luxon';
import type { Member, SleepLog } from './db';
import { getNightScheduleDateTime } from './sleepEngine';

export interface WakeOption {
  cycle: string;
  bed: string | null;
  previous: string | null;
  version: string;
}

// Review and save run this same calculation against fresh member-local evidence.
export function manualWakeOptions(member: Member, wake: DateTime, now: DateTime,
  logs: SleepLog[], receipts: Map<string, string>, editing?: string) {
  const options: WakeOption[] = [];
  let conflict = '';
  const earliest = now.startOf('day').minus({ days: 7 });
  for (const days of [0, 1, 2]) {
    const night = wake.startOf('day').minus({ days });
    const cycle = night.toISODate()!;
    if (editing && editing !== cycle) continue;
    const log = logs.find(row => row.cycle_date === cycle);
    const stamp = log?.in_bed_at ?? receipts.get(cycle);
    const local = log?.in_bed_local_time;
    const actual = stamp ? DateTime.fromISO(stamp, { zone: now.zone })
      : local ? DateTime.fromISO(night.plus({ days: Number(local.slice(0, 2)) < 6 ? 1 : 0 }).toISODate()
        + 'T' + local, { zone: now.zone }) : null;
    const previous = log?.woke_up_local_time || (log?.woke_up_at
      ? DateTime.fromISO(log.woke_up_at, { zone: now.zone }).toFormat('HH:mm') : null);
    if (editing && !previous) {
      conflict = 'The saved wake time changed. Refresh your calendar and try again.';
      continue;
    }
    // Only offer a two-day offset for a real late check-in or an explicit edit.
    if (days === 2 && !actual && !editing) continue;
    const bed = actual ?? getNightScheduleDateTime(member, night).bedtimeDateTime;
    if (!bed.isValid || wake <= bed) {
      if (actual || editing) conflict = 'Choose a wake time after the ' +
        (actual ? 'check-in' : 'scheduled bedtime') + ' on ' + bed.toFormat('MMM d, h:mm a') + '.';
      continue;
    }
    // Keep actual overnight sessions across a long DST day. A schedule alone
    // cannot justify attaching a wake to an earlier, unrelated night.
    if (wake > bed.plus({ days: 1 }) &&
        !(editing && log?.woke_up_at && DateTime.fromISO(log.woke_up_at, { zone: now.zone }).hasSame(wake, 'day'))) continue;
    if (night < earliest) {
      conflict = 'You can only edit nights within the last 7 days.';
      continue;
    }
    const version = JSON.stringify([cycle, wake.toMillis(), bed.toMillis(), !!actual,
      log?.updated_at, log?.woke_up_at, previous, member.timezone]);
    options.push({ cycle, bed: actual?.toFormat('MMM d, h:mm a') ?? null, previous, version });
  }
  const rank = (item: WakeOption) => item.previous ? 2 : item.bed ? 0 : 1;
  options.sort((a, b) => rank(a) - rank(b));
  return { options, conflict: conflict || 'Check the wake date and time for this night.' };
}
