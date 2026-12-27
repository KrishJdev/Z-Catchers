'use client';

import React, { useEffect, useState } from 'react';
import { ResponsiveDialog } from '@/components/ResponsiveDialog';
import { parseJournalUrl, type ParsedJournalLink } from '@/lib/discordLinks';
import { isStandaloneMode } from '@/lib/pushClient';

export function handleNotificationJournal(
  rawUrl: string | null,
  showJournal: (journal: ParsedJournalLink) => void,
): boolean {
  const journal = parseJournalUrl(rawUrl);
  if (!journal) return false;

  if (!isStandaloneMode()) {
    window.location.assign(journal.canonical);
    return true;
  }

  // Notification clicks do not necessarily activate the page. Keep both real
  // links available even if the browser allows a native attempt immediately.
  showJournal(journal);
  if (window.navigator.userActivation?.isActive && document.visibilityState === 'visible') {
    window.location.assign(journal.appUrl);
  }
  return true;
}

export function DiscordJournalHandoff() {
  const [journal, setJournal] = useState<ParsedJournalLink | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.getAll('action').length === 1 && url.searchParams.get('action') === 'open-journal') {
      const journalUrl = url.searchParams.get('journal_url');
      url.searchParams.delete('action');
      url.searchParams.delete('journal_url');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      handleNotificationJournal(journalUrl, setJournal);
    }

    const worker = navigator.serviceWorker;
    if (!worker) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type !== 'OPEN_DISCORD_JOURNAL' || typeof event.data.canonical !== 'string') return;
      if (handleNotificationJournal(event.data.canonical, setJournal)) {
        event.ports[0]?.postMessage({ type: 'OPEN_DISCORD_JOURNAL_ACK' });
      }
    };
    worker.addEventListener('message', handleMessage);
    return () => worker.removeEventListener('message', handleMessage);
  }, []);

  if (!journal) return null;
  const close = () => setJournal(null);

  return (
    <ResponsiveDialog labelledBy="discord-journal-title" onClose={close} className="p-5 md:max-w-sm">
      <h2 id="discord-journal-title" className="text-lg font-semibold">Discord journal</h2>
      <div className="mt-4 grid gap-2">
        <a href={journal.appUrl} className="flex min-h-[44px] items-center justify-center rounded-xl bg-status-amber px-4 font-semibold text-night-bg hover:bg-status-amber/90">
          Open Discord
        </a>
        <a href={journal.canonical} className="flex min-h-[44px] items-center justify-center rounded-xl border border-night-border px-4 text-cream-primary">
          Open in browser
        </a>
        <button type="button" onClick={close} className="min-h-[44px] rounded-xl px-4 text-cream-secondary hover:text-cream-primary">
          Cancel
        </button>
      </div>
    </ResponsiveDialog>
  );
}
