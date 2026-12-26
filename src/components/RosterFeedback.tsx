import React from 'react';
import { DateTime } from 'luxon';
import { toValidLuxonZone } from '../lib/timezone';

export function RosterSkeleton() {
  return (
    <div role="status" className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
      <span className="sr-only">Loading roster…</span>
      {[0, 1, 2, 3].map(index => (
        <div key={index} aria-hidden="true" className="space-y-4 rounded-2xl border border-night-border bg-night-surface p-4 motion-safe:animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-night-elevated" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/2 rounded-full bg-night-border" />
              <div className="h-2 w-1/3 rounded-full bg-night-elevated" />
            </div>
          </div>
          <div className="h-12 rounded-xl bg-night-elevated" />
        </div>
      ))}
    </div>
  );
}

export function RosterStatus({ updated, zone, failed, retrying, retry }: {
  updated: number | null;
  zone: string;
  failed: boolean;
  retrying: boolean;
  retry: () => void;
}) {
  const time = updated === null ? null : DateTime.fromMillis(updated, { zone: toValidLuxonZone(zone) });
  return (
    <div className="mb-3 flex min-h-5 items-center justify-between gap-2 text-xs text-cream-secondary">
      <div className="flex flex-wrap gap-x-2 gap-y-1">
        {failed && <span role="alert" className="text-status-amber">
          {time ? 'Couldn’t refresh. Showing the last roster.' : 'Couldn’t load the roster.'}
        </span>}
        {time && <time dateTime={time.toISO() ?? undefined}>Updated {time.hasSame(DateTime.now().setZone(time.zone), 'day') ? time.toFormat('h:mm:ss a') : time.toFormat('MMM d, h:mm a')}</time>}
      </div>
      {failed && <button type="button" disabled={retrying} onClick={retry}
        className="min-h-11 shrink-0 rounded-xl bg-night-elevated px-4 font-semibold text-status-amber focus-visible:ring-2 focus-visible:ring-status-amber">
        {retrying ? 'Retrying…' : 'Retry'}
      </button>}
    </div>
  );
}
