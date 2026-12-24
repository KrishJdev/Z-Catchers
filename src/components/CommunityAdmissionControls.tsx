'use client';

import { useState, type FormEvent } from 'react';
import type { CommunityAdmissionAction } from '@/lib/communityAdmission';

const labels: Record<CommunityAdmissionAction, string> = {
  approve: 'Approve admission exception',
  revoke: 'Remove admission exception',
  block: 'Block admission and deactivate account',
  lift: 'Lift admission block',
};

type Admission = { blocked: boolean; approved: boolean };

export function CommunityAdmissionControls({ onChanged }: { onChanged: () => Promise<unknown> }) {
  const [discordId, setDiscordId] = useState('');
  const [review, setReview] = useState<{ id: string; admission: Admission } | null>(null);
  const [decision, setDecision] = useState<CommunityAdmissionAction | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);

  const button = 'min-h-[44px] rounded-lg border border-night-border px-3 font-semibold hover:bg-night-elevated disabled:opacity-50';

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = discordId.trim();
    if (busy) return;
    setBusy(true);
    setReview(null);
    setDecision(null);
    setMessage('');
    setNeedsSignIn(false);
    try {
      const result = await fetch(`/api/mod?view=community_admission&discord_id=${encodeURIComponent(id)}`,
        { cache: 'no-store' });
      const body = await result.json();
      if (!result.ok) {
        setNeedsSignIn(result.status === 401);
        setMessage(body.error || 'Could not look up admission.');
        return;
      }
      setReview({ id, admission: body.admission });
    } catch {
      setMessage('Could not look up admission. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function applyDecision() {
    if (!review || !decision || busy) return;
    setBusy(true);
    setMessage('');
    setNeedsSignIn(false);
    try {
      const result = await fetch('/api/mod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_community_admission', discord_id: review.id, decision }),
      });
      const body = await result.json();
      if (!result.ok) {
        setNeedsSignIn(result.status === 401 || result.status === 428);
        setMessage(body.error || 'Could not update admission.');
        return;
      }
      setReview({ id: review.id, admission: body.admission });
      setDecision(null);
      setMessage('Admission updated.');
      await onChanged();
    } catch {
      setMessage('Could not confirm the update. Look up the ID before retrying.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="rounded-xl border border-night-border px-3 text-sm">
      <summary className="cursor-pointer py-3 font-semibold">Discord admission</summary>
      <div className="space-y-3 pb-3">
        <form onSubmit={lookup} className="space-y-2">
          <label htmlFor="admission-discord-id" className="block text-cream-secondary">Verified Discord user ID</label>
          <input id="admission-discord-id" inputMode="numeric" pattern="[0-9]{1,20}" maxLength={20} required
            value={discordId} disabled={busy}
            onChange={event => { setDiscordId(event.target.value); setReview(null); setDecision(null); setMessage(''); }}
            className="min-h-[44px] w-full rounded-lg border border-night-border bg-night-bg px-3 text-base" />
          <button type="submit" disabled={busy} className={button}>Look up</button>
        </form>
        {review && (
          <div className="space-y-2">
            <p className="break-words text-cream-secondary">
              {review.admission.blocked ? 'Blocked' : 'Unblocked'} · {review.admission.approved ? 'Exception approved' : 'Guild membership required for new enrollment'}
            </p>
            {decision ? (
              <div className="space-y-2">
                <p className="break-words">{labels[decision]} for Discord ID <strong>{review.id}</strong>?</p>
                {decision === 'lift' && <p className="text-cream-secondary">Reactivate an existing account separately in the roster.</p>}
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => void applyDecision()} className={button}>Confirm</button>
                  <button type="button" disabled={busy} onClick={() => setDecision(null)} className={button}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[review.admission.approved ? 'revoke' : 'approve', review.admission.blocked ? 'lift' : 'block'].map(action => (
                  <button key={action} type="button" disabled={busy}
                    onClick={() => setDecision(action as CommunityAdmissionAction)} className={button}>
                    {labels[action as CommunityAdmissionAction]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {message && <p role="status" className="text-cream-secondary">{message}</p>}
        {needsSignIn && <a className="inline-flex min-h-[44px] items-center text-status-amber underline" href="/api/auth/discord?prompt=consent">Sign in again with Discord</a>}
      </div>
    </details>
  );
}
