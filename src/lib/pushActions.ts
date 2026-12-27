/**
 * Notification action definitions for Web Push.
 *
 * Chrome renders at most two actions and iOS Safari renders one, so the primary
 * action is always first. Keep the ids in sync with public/sw.js notificationclick.
 */
import { parseJournalUrl } from '@/lib/discordLinks';

export type PushKind = 'wind_down' | 'bedtime_hit' | 'community_nag' | 'wake_nag' | 'strike' | 'test';

export interface PushAction {
  action: 'in_bed' | 'wake_up' | 'open_journal' | 'nagged' | 'snooze';
  title: string;
}

const IN_BED: PushAction = { action: 'in_bed', title: "🛌 I'm in Bed" };
const OPEN_MY_JOURNAL: PushAction = { action: 'open_journal', title: '📖 Open My Journal' };
const NAG_IN_DISCORD: PushAction = { action: 'open_journal', title: '💬 Nag in Discord' };

export function pushActionsFor(kind: PushKind, journalUrl: string | null | undefined): PushAction[] {
  const hasValidJournal = Boolean(parseJournalUrl(journalUrl));
  switch (kind) {
    case 'wind_down':
    case 'bedtime_hit':
      return hasValidJournal ? [IN_BED, OPEN_MY_JOURNAL] : [IN_BED];
    case 'community_nag':
      return hasValidJournal ? [NAG_IN_DISCORD] : [];
    case 'wake_nag':
    case 'strike':
    case 'test':
      return hasValidJournal ? [OPEN_MY_JOURNAL] : [];
  }
}

export function snoozeEnabled() {
  return process.env.SNOOZE_PUSH_ACTIONS === 'true' || process.env.SNOOZE_PUSH_ACTIONS === 'prefer-snooze';
}

export const sleepRoutes = { in_bed: 'in-bed', wake_up: 'wake-up' } as const;
export const WAKE_UP: PushAction = { action: 'wake_up', title: "I'm Awake" };
