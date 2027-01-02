import { ActionFeedback } from './ActionFeedback';
import { errorFeedback } from '@/lib/errorMessages';
import type { ActionError } from '@/lib/errors';
import React from 'react';
import { DateTime } from 'luxon';
import { toValidLuxonZone } from '@/lib/timezone';

export type StrikeHistoryEntry = {
  source_id?: string;
  cycle_date: string;
  record_type: 'strike' | 'metastrike';
  source_type: 'nightly' | 'moderator';
  issued_at: string | null;
  issuance_timezone: string | null;
  recorded_at: string | null;
  changed_at: string | null;
  replacement_until?: string | null;
  counts: boolean;
  status: 'counted' | 'replaced' | 'removed' | 'protected' | 'reversed';
  replaced_strike: boolean;
};

export type StrikeHistoryMonth = {
  month: string;
  timezone: string;
  entries: StrikeHistoryEntry[];
};

const STATUS_LABELS: Record<StrikeHistoryEntry['status'], string> = {
  counted: 'Strike counts',
  replaced: 'Strike replaced',
  removed: 'Strike removed',
  protected: 'Metastrike applied',
  reversed: 'Metastrike reversed',
};

export function StrikeHistoryList({ days, selectedDate, loading, failed, issue, onRetry, onSelectDay }: {
  days: ReadonlyMap<string, StrikeHistoryEntry[]>;
  selectedDate: string;
  loading: boolean;
  failed: boolean;
  issue?: ActionError;
  onRetry: () => void;
  onSelectDay: (date: string) => void;
}) {
  return (
    <section aria-labelledby="strike-history-title" className="border-t border-night-border pt-3">
      <h3 id="strike-history-title" className="text-sm font-bold text-cream-primary">Strike history</h3>
      {loading ? <p role="status" className="mt-2 text-sm text-cream-secondary">Loading strike history…</p>
        : failed ? (
          <ActionFeedback feedback={issue ? errorFeedback(issue)
            : { tone: 'error', message: 'Strike history is unavailable.', recovery: 'retry' }}
            actions={{ retry: onRetry, refresh: onRetry }} />
        ) : days.size === 0 ? (
          <p className="mt-2 text-sm text-cream-secondary">No recorded strikes or Metastrikes this month.</p>
        ) : (
          <ul className="mt-2 divide-y divide-night-border/70">
            {Array.from(days, ([date, entries]) => (
              <li key={date}>
                <button type="button" aria-pressed={selectedDate === date} onClick={() => onSelectDay(date)}
                  className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md px-2 py-2 text-left text-sm hover:bg-night-elevated">
                  <span className={selectedDate === date ? 'font-semibold text-status-amber' : 'font-semibold text-cream-primary'}>
                    {DateTime.fromISO(date).toFormat('LLL d')}
                  </span>
                  <span className="text-cream-secondary">
                    {Array.from(new Set(entries.map(entry => STATUS_LABELS[entry.status]))).join(' · ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

function formatTimestamp(value: string, zone: string) {
  const timestamp = DateTime.fromISO(value, { setZone: true });
  const local = timestamp.setZone(toValidLuxonZone(zone));
  const display = local.isValid ? local : timestamp.toUTC();
  return `${display.toFormat('LLL d, yyyy · h:mm a ZZZZ')} (${local.isValid ? zone : 'UTC'})`;
}

export function StrikeDayDetails({ entries, timezone }: { entries: StrikeHistoryEntry[]; timezone: string }) {
  return (
    <section aria-label="Strike details" className="border-t border-night-border/60 pt-3">
      <h3 className="text-xs font-bold text-cream-primary">Strike details</h3>
      <ul className="mt-2 grid gap-2">
        {entries.map((entry, index) => {
          const isPass = entry.record_type === 'metastrike';
          const source = isPass
            ? (entry.replaced_strike ? 'Metastrike replacement' : entry.issuance_timezone ? 'Bedtime protection' : 'Metastrike pass')
            : (entry.source_type === 'moderator' ? 'Staff correction' : 'Nightly strike');
          const zone = entry.issuance_timezone ?? timezone;
          return (
            <li key={`${entry.source_id ?? index}:${entry.record_type}`}
              className="min-w-0 border-b border-night-border/80 pb-2 text-xs text-cream-secondary last:border-0 last:pb-0 [overflow-wrap:anywhere]">
              <p className="font-semibold text-cream-primary">{STATUS_LABELS[entry.status]} · {source}</p>
              {!isPass && <p className="mt-1">{entry.counts ? 'Counts toward punishments.' : 'No longer counts toward punishments.'}</p>}
              <p className="mt-1">
                {entry.issued_at
                  ? `${isPass ? 'Applied' : 'Issued'} ${formatTimestamp(entry.issued_at, zone)}`
                  : 'Issuance time unavailable'}
              </p>
              {entry.recorded_at && <p className="mt-1">Correction recorded {formatTimestamp(entry.recorded_at, timezone)}</p>}
              {entry.changed_at && <p className="mt-1">Changed {formatTimestamp(entry.changed_at, zone)}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
