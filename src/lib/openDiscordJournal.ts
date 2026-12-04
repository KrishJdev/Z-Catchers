import { parseJournalUrl } from '@/lib/discordLinks';

const APP_HANDOFF_PROBE_MS = 1200;

/**
 * Opens a Discord journal thread, preferring the native app.
 *
 * Attempt Discord's app URL scheme on every platform. Scripted HTTPS navigation is
 * not a reliable Universal Link handoff on iOS. A hidden page indicates a handoff;
 * a bare blur is ambiguous, so keep HTTPS recovery pending until the page regains focus.
 */
export function openDiscordJournal(canonicalUrl: string): boolean {
  if (typeof window === 'undefined') return false;
  const parsed = parseJournalUrl(canonicalUrl);
  if (!parsed) return false;

  let blurPending = false;
  let probeElapsed = false;
  let hiddenDuringProbe = false;
  const onBlur = () => {
    blurPending = true;
  };
  const cleanup = () => {
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('focus', onFocus);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
  const runHttpsFallback = () => {
    cleanup();
    if (document.visibilityState === 'visible') {
      window.location.assign(parsed.canonical);
    }
  };
  const recoverAfterFocus = () => {
    if (!blurPending || hiddenDuringProbe || document.visibilityState !== 'visible') return;
    blurPending = false;
    if (probeElapsed) runHttpsFallback();
  };
  const onFocus = () => recoverAfterFocus();
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      hiddenDuringProbe = true;
      cleanup();
      return;
    }
    recoverAfterFocus();
  };

  window.addEventListener('blur', onBlur);
  window.addEventListener('focus', onFocus);
  document.addEventListener('visibilitychange', onVisibilityChange);

  const anchor = document.createElement('a');
  anchor.href = parsed.appUrl;
  anchor.rel = 'noopener noreferrer';
  anchor.click();

  window.setTimeout(() => {
    probeElapsed = true;
    if (hiddenDuringProbe) return;
    if (document.visibilityState !== 'visible') {
      cleanup();
      return;
    }
    if (blurPending) return;
    // A timer callback has no reliable user activation (notably for SW messages),
    // so use a same-tab HTTPS fallback instead of a popup that may be blocked.
    runHttpsFallback();
  }, APP_HANDOFF_PROBE_MS);

  return true;
}
