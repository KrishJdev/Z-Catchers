'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ActionFeedback } from './ActionFeedback';
import type { Feedback } from '@/lib/errorMessages';
import type { Member } from '@/lib/db';
import {
  fetchMetastrikes, memberMetastrikesEndpoint, metastrikeDate, metastrikeQuotaLabel,
  metastrikeAvailability, metastrikeOutcome, metastrikeTime, type MemberMetastrikes, metastrikeFailure,
} from '@/lib/metastrikeScreens';

export function MemberMetastrikeHistory({ month, member, refreshVersion, onChanged, cycle, onRequest }: {
  month: string;
  cycle?: string;
  onRequest: (cycle?: string) => void;
  member: Member | null | undefined;
  refreshVersion: number;
  onChanged?: () => Promise<void>;
}) {
  const [data, setData] = useState<MemberMetastrikes | null>(null);
  const [readError, setReadError] = useState<Feedback | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const readRequest = useRef<AbortController | null>(null);
  const unconfirmedId = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const locked = loading || Boolean(busyId || feedback?.recovery);
  const endpoint = `${memberMetastrikesEndpoint}?month=${encodeURIComponent(month)}`;

  const reload = () => {
    setLoading(true);
    setReadError(null);
    setAttempt(value => value + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    readRequest.current = controller;
    const checkingId = unconfirmedId.current;
    fetchMetastrikes<MemberMetastrikes>(endpoint, { signal: controller.signal })
      .then(result => {
        if (controller.signal.aborted) return;
        setData(result);
        setReadError(null);
        setLoading(false);
        if (checkingId && checkingId === unconfirmedId.current) {
          const item = result.items.find(request => request.id === checkingId);
          setFeedback({ tone: 'info', message: item
            ? 'Current request status · ' + metastrikeOutcome(item)
            : 'This request is no longer listed for this month.' });
          unconfirmedId.current = null;
          void onChanged?.();
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setData(null);
        setLoading(false);
        setReadError(metastrikeFailure(error));
      });
    return () => controller.abort();
  }, [endpoint, member, refreshVersion, attempt]);

  const withdraw = async (id: string) => {
    if (locked) return;
    // A roster refresh started before this write cannot confirm it.
    readRequest.current?.abort();
    setBusyId(id);
    setFeedback(null);
    try {
      await fetchMetastrikes(memberMetastrikesEndpoint, { body: { action: 'withdraw', request_id: id } });
      setFeedback({ tone: 'success', message: 'Request withdrawn. Your reserved slot is available again.' });
      setData(null);
      reload();
      void onChanged?.();
    } catch (error) {
      const failure = metastrikeFailure(error, true);
      setFeedback(failure);
      if (failure.recovery && failure.recovery !== 'signIn') unconfirmedId.current = id;
      if (failure.recovery === 'signIn') setData(null);
    } finally {
      setBusyId(null);
    }
  };

  const night = cycle ?? data?.current_cycle;
  const unavailable = data && night ? metastrikeAvailability(data, night) : null;
  const otherNightAvailable = data?.choices.some(choice => !choice.unavailable_reason);

  return (
    <section aria-label="Metastrikes" className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button type="button" disabled={locked || !data || Boolean(unavailable)} onClick={() => onRequest(night)}
          className="min-h-[44px] rounded-lg border border-status-amber/40 px-3 text-sm font-semibold text-status-amber disabled:border-night-border disabled:text-cream-secondary">
          {unavailable ?? 'Request Metastrike'}
        </button>
        {night && <span className="text-xs text-cream-secondary">{metastrikeDate(night)}</span>}
        {unavailable && otherNightAvailable && (
          <button type="button" className="min-h-[44px] text-sm font-semibold text-status-amber" disabled={locked} onClick={() => onRequest()}>
            Choose another night
          </button>
        )}
      </div>
      {feedback && !readError && <ActionFeedback feedback={feedback} busy={loading}
        actions={{ retry: reload, refresh: reload, checkStatus: reload }} />}
      {readError ? (
        <ActionFeedback feedback={readError} actions={{ retry: reload, refresh: reload }} />
      ) : !data && feedback?.recovery !== 'signIn' ? (
        <p role="status" className="text-sm text-cream-secondary">Loading Metastrike requests…</p>
      ) : data && (
        <details>
          <summary className="min-h-[44px] cursor-pointer py-3 text-sm font-semibold">Metastrike history</summary>
          <p className="text-xs font-semibold text-status-amber">{metastrikeQuotaLabel(data.quota)}</p>
          {data.items.length === 0 ? (
            <p className="text-sm text-cream-secondary">No requests for this month.</p>
          ) : (
            <ul className="space-y-2">
              {data.items.map(item => (
                <li key={item.id} className="space-y-1 rounded-xl border border-night-border bg-night-elevated/65 p-3 [overflow-wrap:anywhere]">
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold">
                    <time dateTime={item.cycle_date}>{metastrikeDate(item.cycle_date)}</time>
                    <span className="text-status-amber">{metastrikeOutcome(item)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-cream-primary">{item.reason}</p>
                  {item.decision_reason && <p className="whitespace-pre-wrap text-sm text-cream-secondary">{item.decision_reason}</p>}
                  {item.decided_at && <p className="text-xs text-cream-secondary">
                    <time dateTime={item.decided_at}>{metastrikeTime(item.decided_at, item.timezone)}</time>
                  </p>}
                  {item.status === 'pending' && (
                    <button type="button" disabled={locked} onClick={() => void withdraw(item.id)}
                      className="min-h-[44px] rounded-lg border border-night-border bg-night-surface px-3 text-sm font-semibold disabled:opacity-50">
                      {busyId === item.id ? 'Withdrawing…' : 'Withdraw request'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </details>
      )}
    </section>
  );
}
