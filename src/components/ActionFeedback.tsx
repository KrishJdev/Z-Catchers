import React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import type { Feedback, Recovery } from '../lib/errorMessages';

const variants = {
  success: [CheckCircle2, 'border-status-sage/40 bg-status-sage/10 text-status-sage'],
  info: [Info, 'border-status-amber/40 bg-status-amber/10 text-status-amber'],
  warning: [TriangleAlert, 'border-status-amber/40 bg-status-amber/10 text-status-amber'],
  error: [AlertCircle, 'border-status-coral/40 bg-status-coral/10 text-status-coral'],
} as const;

const labels = { retry: 'Retry', refresh: 'Refresh', checkStatus: 'Check status' };
const control = 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-2 font-semibold text-status-amber underline focus-visible:ring-2 focus-visible:ring-status-amber';

// Recovery handlers belong to the caller. A failed write must never automatically retry.
export function ActionFeedback({ feedback, actions, busy = false, id, signInHref }: {
  feedback: Feedback;
  actions?: Partial<Record<Exclude<Recovery, 'signIn'>, () => void>>;
  busy?: boolean;
  id?: string;
  signInHref?: '/api/auth/discord?prompt=consent';
}) {
  const { tone, message, recovery } = feedback;
  const [Icon, style] = variants[tone];
  return (
    <div className={'flex min-w-0 flex-wrap items-center justify-between gap-x-3 rounded-xl border px-3 py-2 text-sm ' + style}>
      <div className="flex min-w-0 flex-1 basis-48 items-start gap-2">
        <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <p id={id} role={tone === 'warning' || tone === 'error' ? 'alert' : 'status'}
          className="min-w-0 text-cream-primary [overflow-wrap:anywhere]">{message}</p>
      </div>
      {recovery === 'signIn' ? (
        <a className={control} href={signInHref ?? '/api/auth/discord'}>Sign in with Discord</a>
      ) : recovery && actions?.[recovery] ? (
        <button type="button" className={control} disabled={busy} onClick={actions[recovery]}>
          {busy ? 'Please wait' : labels[recovery]}
        </button>
      ) : null}
    </div>
  );
}
