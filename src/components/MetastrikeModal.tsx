'use client';

import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { ActionFeedback } from './ActionFeedback';
import type { Feedback } from '@/lib/errorMessages';
import { X } from 'lucide-react';
import { FoxMascot } from '@/components/FoxMascot';
import { ResponsiveDialog } from '@/components/ResponsiveDialog';
import {
  fetchMetastrikes, memberMetastrikesEndpoint, metastrikeDate, metastrikeQuotaLabel,
  metastrikeReasonError, metastrikeFailure, metastrikeOutcome, type MetastrikeRequest, unavailableNights, type MemberMetastrikes,
} from '@/lib/metastrikeScreens';

export function MetastrikeModal({ initialCycle, onClose, onSuccess }: {
  initialCycle?: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [data, setData] = useState<MemberMetastrikes | null>(null);
  const [cycle, setCycle] = useState<string | undefined>(initialCycle);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [loadError, setLoadError] = useState<Feedback | null>(null);
  const [submitError, setSubmitError] = useState<Feedback | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<MetastrikeRequest | null>(null);
  const pending = useRef<{ cycle_date: string; reason: string; request_id: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(null);
    const draft = pending.current;
    const query = draft ? '?month=' + draft.cycle_date.slice(0, 7) : '';
    fetchMetastrikes<MemberMetastrikes>(memberMetastrikesEndpoint + query, { signal: controller.signal })
      .then(window => {
        if (controller.signal.aborted) return;
        setData(window);
        if (draft) {
          const saved = window.items.find(item => item.id === draft.request_id && item.cycle_date === draft.cycle_date);
          if (saved) {
            setSubmitted(saved);
            setSubmitError(null);
            onSuccess();
          } else {
            setSubmitError({ tone: 'info', message: 'No matching request found. Review the selected night and your draft before sending.' });
          }
          return;
        }
        setCycle(previous => window.choices.some(choice => choice.cycle_date === previous) ? previous
          : window.choices.find(choice => choice.cycle_date === window.current_cycle && !choice.unavailable_reason)?.cycle_date
            ?? window.choices.find(choice => !choice.unavailable_reason)?.cycle_date
            ?? window.current_cycle);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLoadError(metastrikeFailure(error));
      });
    return () => controller.abort();
  }, [attempt]);

  const selected = data?.choices.find(choice => choice.cycle_date === cycle);
  const reload = () => {
    setData(null);
    setAttempt(value => value + 1);
  };

  const locked = busy || Boolean(submitError?.recovery);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || selected.unavailable_reason || locked || !data?.submissions_open) return;
    setSubmitError(null);
    const invalidReason = metastrikeReasonError(reason);
    setReasonError(invalidReason);
    if (invalidReason) return;

    const trimmed = reason.trim();
    if (pending.current?.cycle_date !== selected.cycle_date || pending.current.reason !== trimmed) {
      pending.current = { cycle_date: selected.cycle_date, reason: trimmed, request_id: crypto.randomUUID() };
    }
    setBusy(true);
    try {
      const { item } = await fetchMetastrikes<{ item: MetastrikeRequest }>(memberMetastrikesEndpoint,
        { body: { action: 'submit', ...pending.current } });
      setSubmitted(item);
      onSuccess();
    } catch (error) {
      setSubmitError(metastrikeFailure(error, true));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResponsiveDialog labelledBy="metastrike-request-title" onClose={busy ? () => {} : onClose}
      className="max-h-[90dvh] space-y-4 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:max-w-lg md:p-6">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="shrink-0"><FoxMascot state="lantern" size={40} /></span>
        <h2 id="metastrike-request-title" className="flex-1 text-lg font-bold">Request Metastrike</h2>
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-night-border text-cream-secondary">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {!data && !loadError && <p role="status" className="text-sm text-cream-secondary">Loading sleep cycles…</p>}
      {loadError && <ActionFeedback feedback={loadError} actions={{ retry: reload, refresh: reload }} />}
      {data && submitError && <ActionFeedback feedback={submitError}
        actions={{ retry: reload, refresh: reload, checkStatus: reload }} />}

      {submitted && (
        <div className="space-y-3">
          <ActionFeedback feedback={{ tone: 'success', message: submitted.status === 'pending'
            ? 'Metastrike request sent for review.' : 'Metastrike request · ' + metastrikeOutcome(submitted) }} />
          <button type="button" onClick={onClose} autoFocus
            className="min-h-[44px] rounded-lg bg-status-amber px-4 py-2 text-sm font-bold text-night-bg">Done</button>
        </div>
      )}
      {data && !submitted && (
        <form onSubmit={submit} className="space-y-3">
          {data.submissions_open ? (
            <p className="text-sm text-cream-secondary">Your request reserves one monthly slot. If approval arrives after cutoff, we check the night and return the slot if there was no strike.</p>
          ) : (
            <p role="status" className="text-sm text-cream-secondary">
              Metastrike requests are closed for now.
            </p>
          )}
          <label htmlFor="metastrike-cycle" className="block text-sm font-semibold">
            Sleep-cycle date <span className="font-normal text-cream-secondary">({data.timezone})</span>
          </label>
          <select id="metastrike-cycle" value={cycle ?? ''} disabled={locked} onChange={event => {
            setCycle(event.target.value);
            setSubmitError(null);
          }} aria-describedby="metastrike-quota"
            className="min-h-[44px] w-full rounded-lg border border-night-border bg-night-elevated px-2 text-sm">
            {cycle && !selected && <option value={cycle}>{metastrikeDate(cycle)} · Outside the request window</option>}
            {data.choices.map(choice => (
              <option key={choice.cycle_date} value={choice.cycle_date}>
                {metastrikeDate(choice.cycle_date)}
                {choice.cycle_date === data.current_cycle ? ' · Current cycle' : ''}
                {choice.unavailable_reason ? ` · ${unavailableNights[choice.unavailable_reason]}` : ''}
              </option>
            ))}
          </select>
          {selected && <p id="metastrike-quota" aria-live="polite" className="text-sm font-semibold text-status-amber">
            {metastrikeQuotaLabel(selected.quota)}
          </p>}
          {data.submissions_open && (
            <>
              {selected?.unavailable_reason && <p role="status" className="text-sm text-cream-secondary">
                {unavailableNights[selected.unavailable_reason]}. Choose an available cycle to send a request.
              </p>}
              <label htmlFor="metastrike-reason" className="block text-sm font-semibold">Reason</label>
              <textarea id="metastrike-reason" rows={3} value={reason} disabled={locked} aria-required="true"
                aria-invalid={Boolean(reasonError)} aria-describedby={reasonError ? 'metastrike-reason-error' : undefined}
                onChange={event => {
                  setReason(event.target.value);
                  setReasonError('');
                }} className="w-full rounded-lg border border-night-border bg-night-elevated p-3 text-sm" />
              {reasonError && <p id="metastrike-reason-error" role="alert" className="text-sm text-status-coral">{reasonError}</p>}
              <button type="submit" disabled={locked || !selected || Boolean(selected.unavailable_reason)}
                className="min-h-[44px] rounded-lg bg-status-amber px-4 py-2 text-sm font-bold text-night-bg disabled:opacity-50">
                {busy ? 'Sending…' : 'Send request'}
              </button>
            </>
          )}
        </form>
      )}
    </ResponsiveDialog>
  );
}
