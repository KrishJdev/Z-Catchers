'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PushFlags } from '@/lib/pushActionSettings';
import { isRevision } from '@/lib/appearance';

type Settings = PushFlags & { revision: number; deployment: PushFlags; needsSignIn?: boolean };
const controls = [
  ['personal', 'Personal sleep actions', '“I’m in Bed” on bedtime reminders and “I’m Awake” on wake nags.'],
  ['community', 'Community actions', '“Nagged!” on community reminders.'],
] as const;

async function confirmed(response: Response): Promise<Settings> {
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (!isRevision(data?.revision) || controls.some(([flag]) =>
    typeof data[flag] !== 'boolean' || typeof data.deployment?.[flag] !== 'boolean')) throw new Error();
  return data;
}

export function PushActionControl() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [unverified, setUnverified] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const request = useRef(0);
  const writing = useRef(false);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    try {
      const response = await fetch('/api/mod?view=push_actions', {
        cache: 'no-store', signal: AbortSignal.timeout(15000),
      });
      if (id !== request.current) return;
      if (response.status === 401) setStatus(401);
      const next = await confirmed(response);
      if (id !== request.current) return;
      setSaved(next);
      setUnverified(false);
      setStatus(current => {
        if (next.needsSignIn) return 428;
        return current === 200 || current === 401 || current === 428 ? null : current;
      });
    } catch {
      if (id === request.current) setUnverified(true);
    }
  }, []);

  useEffect(() => {
    const sync = () => { if (!writing.current) void refresh(); };
    sync();
    window.addEventListener('focus', sync);
    return () => {
      request.current++;
      window.removeEventListener('focus', sync);
    };
  }, [refresh]);

  async function toggle(flag: keyof PushFlags) {
    if (!saved || writing.current || unverified || !saved.deployment[flag]) return;
    writing.current = true;
    request.current++;
    setSaving(true);
    setStatus(null);
    let failure = 503;
    try {
      const response = await fetch('/api/mod', {
        method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set_push_action_flag', flag, enabled: !saved[flag], expected_revision: saved.revision,
        }),
      });
      if (!response.ok) failure = response.status;
      const next = await confirmed(response);
      if (next[flag] === saved[flag] || next.revision <= saved.revision) throw new Error();
      setSaved(next);
      setStatus(200);
    } catch {
      setStatus(failure);
      await refresh();
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  const signIn = status === 401 || status === 428;
  return (
    <section className="rounded-2xl border border-night-border bg-night-elevated p-4">
      <h3 className="text-sm font-bold">Push notification actions</h3>
      <p className="mt-1 text-xs leading-relaxed text-cream-secondary">
        Applies to everyone. Reminders, journal links and individual preferences stay the same.
      </p>
      {controls.map(([flag, label, description]) => {
        const locked = saved && !saved.deployment[flag];
        return (
          <div key={flag} className="mt-2">
            <button type="button" role="switch" aria-checked={saved?.[flag] ?? false}
              aria-describedby={`push-${flag}`} onClick={() => void toggle(flag)}
              disabled={!saved || saving || unverified || signIn || !!locked}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-lg text-left text-sm font-semibold focus-visible:ring-2 focus-visible:ring-status-amber disabled:opacity-60">
              {label}
              <span aria-hidden="true" className={`ml-auto flex h-6 w-11 shrink-0 rounded-full p-1 ${saved?.[flag] ? 'justify-end bg-status-amber' : 'bg-cream-secondary'}`}>
                <span className="h-4 w-4 rounded-full bg-night-bg" />
              </span>
            </button>
            <p id={`push-${flag}`} className="text-xs leading-relaxed text-cream-secondary">
              {description}
              {locked && <span className="block text-status-amber">
                Disabled by deployment. Saved setting is {saved[flag] ? 'on' : 'off'}.
              </span>}
            </p>
          </div>
        );
      })}
      <div role="status" className="mt-2 text-xs text-status-amber">
        {saving ? 'Saving…' : signIn ? (
          <a className="inline-flex min-h-[44px] items-center underline" href="/api/auth/discord?prompt=consent">Sign in again with Discord</a>
        ) : unverified ? (
          <>Couldn’t verify settings. <button type="button" className="min-h-[44px] underline" onClick={refresh}>Retry</button></>
        ) : !saved ? 'Loading settings…'
          : status === 409 ? 'Settings changed elsewhere. Review both switches before trying again.'
          : status === 200 ? 'Push actions saved.'
          : status === 403 ? 'Owner access is required.'
          : status ? 'Couldn’t confirm the change. Review the saved settings.' : null}
      </div>
    </section>
  );
}
