import { parseJournalUrl, type ParsedJournalLink } from '@/lib/discordLinks';

const APP_HANDOFF_PROBE_MS = 2200;
let cancelPending: (() => void) | undefined;

/** A timeout cannot distinguish a missing client from a slow protocol prompt. */
export function openDiscordJournal(
  rawUrl: string | null,
  showRecovery: (journal: ParsedJournalLink | null) => void,
): boolean {
  if (typeof window === 'undefined') return false;
  const journal = parseJournalUrl(rawUrl);
  if (!journal) return false;

  cancelPending?.();
  showRecovery(null);
  if (document.visibilityState !== 'visible') {
    showRecovery(journal);
    return true;
  }

  // Desktop may only blur when Discord takes focus. Never retry on return.
  const cancel = () => {
    window.clearTimeout(timer);
    window.removeEventListener('blur', cancel);
    window.removeEventListener('pagehide', cancel);
    document.removeEventListener('visibilitychange', cancel);
    cancelPending = undefined;
  };
  const timer = window.setTimeout(() => {
    cancel();
    if (document.visibilityState === 'visible' && document.hasFocus()) {
      showRecovery(journal);
    }
  }, APP_HANDOFF_PROBE_MS);
  cancelPending = cancel;
  window.addEventListener('blur', cancel);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', cancel);

  try {
    const anchor = document.createElement('a');
    anchor.href = journal.appUrl;
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  } catch {
    cancel();
    // Only a rejected launch during a user gesture warrants an automatic web tab.
    // Notifications may lack activation, so keep a clickable alternative for them.
    if (window.navigator.userActivation?.isActive) {
      window.open(journal.canonical, '_blank', 'noopener,noreferrer');
    } else {
      showRecovery(journal);
    }
  }
  return true;
}
