import type { Member } from './db';
import { getDiscordJournalUrl } from './discordJournal';
import { isManualBedtimeNagWindow, type MemberState } from './sleepEngine';
import type { FoxMascotState } from '@/components/FoxMascot';

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

export interface GuidedTourStep {
  id: string;
  title: string;
  description: string;
  /** Default CSS selector for the target element */
  target: string;
  secondaryTarget?: string;
  /** Optional CSS selector used on desktop/tablet (>= 768px) */
  desktopTarget?: string;
  /** Optional CSS selector used on mobile (< 768px) */
  mobileTarget?: string;
  /** Preferred placement relative to the spotlighted target */
  placement?: TourPlacement;
  /** Contextual Sleepy Fox pose shown beside the step counter */
  foxState?: FoxMascotState;
}

export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface SizeBox {
  width: number;
  height: number;
}

export interface ComputedTooltipPosition {
  top: number;
  left: number;
  actualPlacement: 'top' | 'bottom' | 'left' | 'right' | 'center';
  arrowOffset: number;
}

export interface GuidedTourMemberBuckets {
  overdue: readonly { member: { id: string } }[];
  windingDown: readonly { member: { id: string } }[];
  awake: readonly { member: { id: string } }[];
  sleeping: readonly { member: { id: string } }[];
}

export type GuidedTourBucketId = 'overdue-past-bedtime' | 'winding-down' | 'awake' | 'sleeping';

export function getTourMemberBucketId(
  memberId: string | null | undefined,
  buckets: GuidedTourMemberBuckets,
): GuidedTourBucketId | null {
  if (!memberId) return null;
  if (buckets.overdue.some(({ member }) => member.id === memberId)) return 'overdue-past-bedtime';
  if (buckets.windingDown.some(({ member }) => member.id === memberId)) return 'winding-down';
  if (buckets.awake.some(({ member }) => member.id === memberId)) return 'awake';
  if (buckets.sleeping.some(({ member }) => member.id === memberId)) return 'sleeping';
  return null;
}

/** Leave the outline visible even on full-width controls like the mobile check-in bar. */
export function getTourSpotlight(rect: RectBox, viewport: SizeBox) {
  const padding = 6;
  const x = Math.max(3, rect.left - padding);
  const y = Math.max(3, rect.top - padding);
  const width = Math.min(viewport.width - x - 3, rect.left + rect.width + padding - x);
  const height = Math.min(viewport.height - y - 3, rect.top + rect.height + padding - y);
  if (width <= 0 || height <= 0) return null;
  const r = Math.min(14, width / 2, height / 2);
  const w = width - 2 * r;
  const h = height - 2 * r;
  const path = [
    `M${x + r} ${y}`,
    `h${w} q${r} 0 ${r} ${r}`,
    `v${h} q0 ${r} ${-r} ${r}`,
    `h${-w} q${-r} 0 ${-r} ${-r}`,
    `v${-h} q0 ${-r} ${r} ${-r} Z`,
  ].join(' ');
  return { x, y, width, height, path };
}

export function getTourNagTarget(
  overdue: readonly { member: Member; state: MemberState }[],
  viewerId?: string,
): string | null {
  return overdue.find(({ member, state }) =>
    member.id !== viewerId && !member.is_in_bed && !state.checkedInEarly && !state.isSleepShieldActive &&
    !member.is_metastrike_active && member.tonight_strike_log?.record_type !== 'metastrike' &&
    isManualBedtimeNagWindow(state.diffMinutes) && getDiscordJournalUrl(member.journal_url)
  )?.member.id ?? null;
}

export const ZC_GUIDED_TOUR_STEPS: readonly GuidedTourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to the Fox Den',
    description: 'We help each other get to bed on time. Check in at night, log when you wake up, and give friends a gentle nudge when they’re up late.',
    target: '[data-tour="tour-roster-intro"]',
    foxState: 'lantern',
  },
  {
    id: 'quick-checkin',
    title: 'Your nightly routine',
    description: 'Tap “I’m in bed” at bedtime. After a 10-minute grace period, a missed check-in can earn a strike. In the morning, tap “I woke up” or enter your wake time manually.',
    target: '[data-tour="tour-quick-checkin"]',
    foxState: 'sleeping',
  },
  {
    id: 'sleep-shield',
    title: 'Meet your Sleep Shield',
    description: 'Community alerts pause 15 minutes before bedtime. Personal reminders and nags can still reach you until you check in. Sleep Shield then protects your eight-hour rest window.',
    target: '[data-tour="tour-clock-shield"]',
    mobileTarget: '[data-tour="tour-mobile-shield"]',
    foxState: 'sleeping',
  },
  {
    id: 'roster-buckets',
    title: 'Who’s still awake?',
    description: 'Open a group to see who’s Overdue, Winding Down, Awake or Sleeping. Everyone’s bedtime is shown in your time zone.',
    target: '[data-tour="tour-groups"]',
    foxState: 'lantern',
  },
  {
    id: 'member-card-nag',
    title: 'Give a friend a nudge',
    description: 'For an overdue friend, “Nag in Journal” opens Discord so you can write a message. For a quick push reminder, open Details and choose “Nag Notif” when available. Keep it friendly!',
    target: '[data-tour="tour-primary-card"]',
    foxState: 'alert',
  },
  {
    id: 'buddy-filter',
    secondaryTarget: '[data-tour="tour-primary-card"] [data-tour="tour-star"]',
    title: 'Keep your buddies close',
    description: 'Tap the star on a friend’s card to add them to Starred. Switch back to All whenever you want to see the whole den.',
    target: '[data-tour="tour-roster-filter"]',
    foxState: 'logo',
  },
  {
    id: 'card-details',
    title: 'How strikes work',
    description: 'Check your monthly count in Details on your card. Every third strike adds a punishment task. Strikes reset each month, but unfinished tasks carry over.',
    target: '[data-tour="tour-strikes"]',
    foxState: 'alert',
  },
  {
    id: 'metastrike',
    title: 'Life happens',
    description: 'Something unexpected kept you up? Choose “Request Metastrike” in your Details. A moderator reviews your request. You can use up to three approved passes each month.',
    target: '[data-tour="tour-pass"]',
    foxState: 'lantern',
  },
  {
    id: 'my-sleep',
    title: 'Make your schedule yours',
    description: 'Open My Sleep to review your calendar, plan your weekly schedule and track punishments. Changes you make to your schedule or time zone take 48 hours to apply.',
    target: '[data-tour="tour-sleep-views"]',
    foxState: 'logo',
  },
  {
    id: 'push-notifications',
    title: 'You’re all set!',
    description: 'Use the bell to choose which bedtime reminders and community alerts you get. Replay this tour anytime from Account settings. Sleep well!',
    target: '[data-tour="tour-push-bell"]',
    foxState: 'sleeping',
  },
];

/**
 * Resolves the appropriate CSS selector for a tour step at a given viewport width.
 */
export function resolveStepSelector(step: GuidedTourStep, viewportWidth: number): string {
  if (viewportWidth < 768 && step.mobileTarget) {
    return step.mobileTarget;
  }
  if (viewportWidth >= 768 && step.desktopTarget) {
    return step.desktopTarget;
  }
  return step.target;
}

/** Leave room for the spotlight while letting long copy scroll on compact screens. */
export function getTourCardHeightLimit(target: RectBox | null, viewport: SizeBox): number {
  const full = Math.max(1, viewport.height - 24);
  if (!target || viewport.width >= 640) return full;
  const room = Math.max(target.top, viewport.height - target.top - target.height);
  return Math.min(full, Math.max(156, Math.floor(room) - 26));
}

/**
 * Computes an in-bounds tooltip position and pointer offset relative to a target rect.
 * Keeps the popover cleanly inside the viewport across narrow mobile and wide desktop screens.
 */
export function computeTooltipPosition(
  targetRect: RectBox | null,
  tooltipSize: SizeBox,
  viewport: SizeBox,
  preferredPlacement: TourPlacement = 'auto',
  gap = 14,
  margin = 12
): ComputedTooltipPosition {
  const safeWidth = Math.max(1, tooltipSize.width);
  const safeHeight = Math.max(1, tooltipSize.height);
  const maxLeft = Math.max(margin, viewport.width - safeWidth - margin);
  const maxTop = Math.max(margin, viewport.height - safeHeight - margin);

  if (!targetRect || targetRect.width <= 0 || targetRect.height <= 0) {
    return {
      top: clamp(Math.round((viewport.height - safeHeight) / 2), margin, maxTop),
      left: clamp(Math.round((viewport.width - safeWidth) / 2), margin, maxLeft),
      actualPlacement: 'center',
      arrowOffset: Math.round(safeWidth / 2),
    };
  }

  const targetCenterX = targetRect.left + targetRect.width / 2;
  const targetCenterY = targetRect.top + targetRect.height / 2;
  const targetBottom = targetRect.top + targetRect.height;
  const targetRight = targetRect.left + targetRect.width;

  const spaceTop = targetRect.top - margin;
  const spaceBottom = viewport.height - targetBottom - margin;
  const spaceLeft = targetRect.left - margin;
  const spaceRight = viewport.width - targetRight - margin;

  const isNarrow = viewport.width < 640;
  const order: Array<'top' | 'bottom' | 'left' | 'right'> = isNarrow
    ? preferredPlacement === 'top'
      ? ['top', 'bottom']
      : ['bottom', 'top']
    : preferredPlacement === 'auto'
    ? ['bottom', 'top', 'right', 'left']
    : [
        preferredPlacement,
        ...(['bottom', 'top', 'right', 'left'] as const).filter((p) => p !== preferredPlacement),
      ];

  const fits = (side: 'top' | 'bottom' | 'left' | 'right') => {
    if (side === 'bottom') return spaceBottom >= safeHeight + gap;
    if (side === 'top') return spaceTop >= safeHeight + gap;
    if (side === 'right') return spaceRight >= safeWidth + gap;
    return spaceLeft >= safeWidth + gap;
  };

  let chosen: 'top' | 'bottom' | 'left' | 'right' =
    order.find(fits) ?? (spaceBottom >= spaceTop ? 'bottom' : 'top');

  let top = margin;
  let left = margin;

  if (chosen === 'bottom') {
    top = Math.min(maxTop, targetBottom + gap);
    left = clamp(Math.round(targetCenterX - safeWidth / 2), margin, maxLeft);
  } else if (chosen === 'top') {
    top = Math.max(margin, targetRect.top - gap - safeHeight);
    left = clamp(Math.round(targetCenterX - safeWidth / 2), margin, maxLeft);
  } else if (chosen === 'right') {
    left = Math.min(maxLeft, targetRight + gap);
    top = clamp(Math.round(targetCenterY - safeHeight / 2), margin, maxTop);
  } else {
    left = Math.max(margin, targetRect.left - gap - safeWidth);
    top = clamp(Math.round(targetCenterY - safeHeight / 2), margin, maxTop);
  }

  // If the tooltip still overlaps a tall target on narrow screens, pick the side with more room
  if (isNarrow && chosen === 'bottom' && top < targetBottom + 4 && spaceTop > spaceBottom) {
    chosen = 'top';
    top = Math.max(margin, targetRect.top - gap - safeHeight);
  }

  // Keep every placement branch in bounds, including targets that are themselves
  // partly outside the viewport and tooltips taller or wider than the viewport.
  top = clamp(top, margin, maxTop);
  left = clamp(left, margin, maxLeft);

  const arrowOffset =
    chosen === 'top' || chosen === 'bottom'
      ? clamp(Math.round(targetCenterX - left), 24, Math.max(24, safeWidth - 24))
      : clamp(Math.round(targetCenterY - top), 24, Math.max(24, safeHeight - 24));

  return {
    top: Math.round(top),
    left: Math.round(left),
    actualPlacement: chosen,
    arrowOffset,
  };
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}
