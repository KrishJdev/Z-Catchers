'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ResponsiveDialog } from '@/components/ResponsiveDialog';
import type { ParsedJournalLink } from '@/lib/discordLinks';
import { openDiscordJournal } from '@/lib/openDiscordJournal';

const JournalRecovery = createContext<(journal: ParsedJournalLink | null) => void>(() => {});

export function DiscordJournalLink({ href, onLaunch, ...props }: {
  href: string;
  onLaunch?: () => void;
  className: string;
  children: React.ReactNode;
  'aria-label'?: string;
}) {
  const showRecovery = useContext(JournalRecovery);
  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer"
      onClick={event => {
        // Preserve explicit browser actions such as Ctrl-click and copy link.
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onLaunch?.();
        openDiscordJournal(href, showRecovery);
      }}
    />
  );
}

export function DiscordJournalHandoff({ children }: { children: React.ReactNode }) {
  const [journal, setJournal] = useState<ParsedJournalLink | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.getAll('action').length === 1 && url.searchParams.get('action') === 'open-journal') {
      const journalUrl = url.searchParams.get('journal_url');
      url.searchParams.delete('action');
      url.searchParams.delete('journal_url');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      openDiscordJournal(journalUrl, setJournal);
    }

    const worker = navigator.serviceWorker;
    const handleMessage = (event: MessageEvent) => {
      // Also accept journal actions from workers installed before the app-first rollout.
      if (event.data?.type !== 'OPEN_DISCORD_JOURNAL_NATIVE' && event.data?.type !== 'OPEN_DISCORD_JOURNAL') return;
      if (typeof event.data.canonical === 'string' && openDiscordJournal(event.data.canonical, setJournal)) {
        event.ports[0]?.postMessage({ type: 'OPEN_DISCORD_JOURNAL_ACK' });
      }
    };
    worker?.addEventListener('message', handleMessage);
    return () => {
      worker?.removeEventListener('message', handleMessage);
    };
  }, []);

  const close = () => setJournal(null);
  return (
    <JournalRecovery.Provider value={setJournal}>
      {children}
      {journal && (
        <ResponsiveDialog labelledBy="discord-journal-title" onClose={close} className="p-5 md:max-w-sm">
          <h2 id="discord-journal-title" className="text-lg font-semibold">Discord journal</h2>
          <p className="mt-2 text-sm text-cream-secondary">
            If Discord didn’t open, try again or open the journal in a new browser tab.
          </p>
          <div className="mt-4 grid gap-2">
            <a href={journal.appUrl} onClick={close} className="flex min-h-[44px] items-center justify-center rounded-xl bg-status-amber px-4 font-semibold text-night-bg hover:bg-status-amber/90">
              Open Discord
            </a>
            <a href={journal.canonical} target="_blank" rel="noopener noreferrer" onClick={close} className="flex min-h-[44px] items-center justify-center rounded-xl border border-night-border px-4 text-cream-primary">
              Open in browser
            </a>
            <button type="button" onClick={close} className="min-h-[44px] rounded-xl px-4 text-cream-secondary hover:text-cream-primary">
              Cancel
            </button>
          </div>
        </ResponsiveDialog>
      )}
    </JournalRecovery.Provider>
  );
}
