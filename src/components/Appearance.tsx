'use client';
import { ActionFeedback } from './ActionFeedback';
import { modFailure } from '@/lib/modFeedback';
import type { Feedback } from '@/lib/errorMessages';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { latestAppearance, parseAppearance, type Appearance } from '@/lib/appearance';

type AppearanceState = {
  saved: Appearance | null;
  readFailed: boolean;
  refresh: () => Promise<boolean | undefined>;
  confirm: (next: Appearance) => void;
};

const AppearanceContext = createContext<AppearanceState | null>(null);

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<Appearance | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  const pending = useRef<AbortController | null>(null);

  const confirm = useCallback((next: Appearance) => {
    pending.current?.abort();
    pending.current = null;
    setSaved(current => latestAppearance(current, next));
    setReadFailed(false);
  }, []);

  const refresh = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('/api/appearance', { cache: 'no-store', signal: controller.signal });
      const next = response.ok && parseAppearance(await response.json());
      if (pending.current !== controller) return;
      if (!next) throw new Error('Appearance unavailable');
      setSaved(current => latestAppearance(current, next));
      setReadFailed(false);
      return true;
    } catch {
      if (pending.current === controller) setReadFailed(true);
    } finally {
      window.clearTimeout(timer);
      if (pending.current === controller) pending.current = null;
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      if (!document.hidden) void refresh();
    };
    sync();
    const timer = window.setInterval(sync, 60000);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('online', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('online', sync);
      pending.current?.abort();
      pending.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    if (saved?.winter_enabled) document.documentElement.dataset.season = 'winter';
    return () => { delete document.documentElement.dataset.season; };
  }, [saved?.winter_enabled]);

  return (
    <AppearanceContext.Provider value={{ saved, readFailed, refresh, confirm }}>
      {children}
    </AppearanceContext.Provider>
  );
}

// Stagger the flakes across a full cycle, so the first frame already looks like snowfall.
export function Snowfall() {
  const appearance = useContext(AppearanceContext);
  if (!appearance?.saved?.winter_enabled) return null;
  return <Snowfield />;
}

export function Snowfield() {
  return (
    <div aria-hidden="true" className="winter-snow">
      {Array.from({ length: 96 }, (_, i) => {
        const edge = i % 6 === 0;
        const crystal = i % 12 === 0 || i % 12 === 7 || i % 12 === 3;
        const seconds = (crystal ? 24 : 31) + (i * 7) % 17;
        return (
          <span key={i} className={edge ? (i % 24 < 12 ? 'snow-left' : 'snow-right') : undefined} style={{
            left: edge ? undefined : `${(i * 61.8 + 2) % 100}%`,
            width: crystal ? 13 + i % 6 : 2 + i % 4,
            opacity: crystal ? 0.64 : 0.32 + (i % 5) * 0.09,
            animationDuration: `${seconds}s`,
            animationDelay: `-${seconds * ((i * 37 + 17) % 101) / 101}s`,
          }}>
            {crystal && <Snowflake size="100%" strokeWidth={1.5} />}
          </span>
        );
      })}
    </div>
  );
}

export function WinterThemeControl() {
  const appearance = useContext(AppearanceContext);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  if (!appearance) return null;
  const { saved, confirm, refresh, readFailed } = appearance;
  const check = async () => {
    setSaving(true);
    if (await refresh()) setFeedback({ tone: 'info', message: 'Review the refreshed theme setting.' });
    setSaving(false);
  };

  async function toggle() {
    if (!saved || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/mod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set_winter_theme', winter_enabled: !saved.winter_enabled, expected_revision: saved.revision,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const next = response.ok && parseAppearance(await response.json());
      if (next && next.revision > saved.revision && next.winter_enabled !== saved.winter_enabled) {
        confirm(next);
        setFeedback({ tone: 'success', message: 'Winter theme saved.' });
      } else {
        setFeedback(modFailure(response));
      }
    } catch {
      setFeedback(modFailure());
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-night-border bg-night-elevated p-4">
      <h3 className="text-sm font-bold">Appearance</h3>
      <button type="button" role="switch" aria-checked={saved?.winter_enabled ?? false}
        aria-describedby="winter-caption" disabled={!saved || saving || readFailed || Boolean(feedback?.recovery)}
        onClick={toggle}
        className="mt-1 flex min-h-[44px] w-full items-center gap-2 rounded-lg text-sm font-semibold focus-visible:ring-2 focus-visible:ring-status-amber disabled:opacity-60">
        <Snowflake aria-hidden="true" className="h-5 w-5 text-status-amber" />
        Winter theme
        <span aria-hidden="true" className={`ml-auto flex h-6 w-11 shrink-0 rounded-full p-1 ${saved?.winter_enabled ? 'justify-end bg-status-amber' : 'bg-cream-secondary'}`}>
          <span className="h-4 w-4 rounded-full bg-night-bg" />
        </span>
      </button>
      <p id="winter-caption" className="text-xs leading-relaxed text-cream-secondary">
        Applies to everyone on the website and installed app.
      </p>
      {saving || (!saved && !readFailed) ? <p role="status">{saving ? 'Please wait…' : 'Loading appearance…'}</p>
        : (feedback || readFailed) && <ActionFeedback feedback={readFailed && feedback?.recovery !== 'signIn'
          ? { tone: 'warning', message: 'Could not verify the theme setting.', recovery: 'retry' } : feedback!}
          actions={{ refresh: check, checkStatus: check, retry: check }} signInHref="/api/auth/discord?prompt=consent" />}
    </section>
  );
}
