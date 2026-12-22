export interface GuidedTourProgress {
  memberId: string;
  completed: boolean;
}

const GUIDED_TOUR_COMPLETION_KEY = 'zcatchers_guided_tour_completed';

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem'>;

function getBrowserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function getGuidedTourCompletionKey(memberId: string): string {
  return `${GUIDED_TOUR_COMPLETION_KEY}:${encodeURIComponent(memberId)}`;
}

export function hasCompletedGuidedTour(memberId: string, storage?: StorageReader | null): boolean {
  if (!memberId) return false;

  try {
    const target = storage === undefined ? getBrowserStorage() : storage;
    return target?.getItem(getGuidedTourCompletionKey(memberId)) === 'true';
  } catch {
    return false;
  }
}

export function markGuidedTourCompleted(memberId: string, storage?: StorageWriter | null): void {
  if (!memberId) return;

  try {
    const target = storage === undefined ? getBrowserStorage() : storage;
    target?.setItem(getGuidedTourCompletionKey(memberId), 'true');
  } catch {
    // Storage can be unavailable in private browsing or restricted browser contexts.
  }
}

export function getTourOffer(
  onboardingResolved: boolean,
  memberId: string | null | undefined,
  progress: GuidedTourProgress | null,
): 'setup' | 'standalone' | null {
  if (!memberId || progress?.memberId !== memberId || progress.completed) return null;
  return onboardingResolved ? 'standalone' : 'setup';
}
