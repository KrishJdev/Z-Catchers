import type { FoxMascotState } from '@/components/FoxMascot';

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

export interface GuidedTourStep {
  id: string;
  title: string;
  description: string;
  /** Default CSS selector for the target element */
  target: string;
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

/**
 * Core Z Catchers guided tour steps walking through live roster buckets,
 * timezone conversion, check-ins, buddy filtering, Discord nags, details,
 * My Sleep, and push notification settings.
 */
export const ZC_GUIDED_TOUR_STEPS: readonly GuidedTourStep[] = [
  {
    id: 'roster-buckets',
    title: 'Live bedtime roster',
    description:
      'Friends are grouped into Overdue, Winding Down, Awake, and Sleeping based on their local schedule. Fold or expand any group, and glance at the Sleepy Fox beside Roster to see how busy the den is.',
    target: '[data-tour="tour-roster-intro"]',
    placement: 'bottom',
    foxState: 'lantern',
  },
  {
    id: 'shared-clock',
    title: 'One clock in your timezone',
    description:
      'Every bedtime on the board converts automatically into your local timezone, including half-hour zones like India. Sleep Shield stays active during your 8-hour rest window and 15 minutes before bedtime.',
    target: '[data-tour="tour-clock-shield"]',
    desktopTarget: '[data-tour="tour-clock-shield"]',
    mobileTarget: '[data-tour="tour-header-brand"]',
    placement: 'bottom',
    foxState: 'logo',
  },
  {
    id: 'quick-checkin',
    title: 'Check in when you hit bed',
    description:
      "Tap I'm in bed before your grace period ends to mute community nags and protect your streak. In the morning, log I woke up or enter a wake time manually.",
    target: '[data-tour="tour-quick-checkin"]',
    placement: 'bottom',
    foxState: 'sleeping',
  },
  {
    id: 'buddy-filter',
    title: 'Focus on Starred buddies',
    description:
      "Switch between All members and your Starred accountability list. Tap the star icon on any friend's card to keep their bedtime easy to check.",
    target: '[data-tour="tour-roster-filter"]',
    placement: 'bottom',
    foxState: 'logo',
  },
  {
    id: 'member-card-nag',
    title: 'Converted bedtimes and Discord nags',
    description:
      "Each card shows your friend's bedtime in your time plus minutes overdue or left in grace. Use Nag in Journal or Say Goodnight to open their Discord journal thread.",
    target: '[data-tour="tour-primary-card"]',
    placement: 'bottom',
    foxState: 'alert',
  },
  {
    id: 'card-details',
    title: 'Schedules, strikes, and Metastrikes',
    description:
      "Open Details to view a member's local schedule, streak, and monthly strike count. Your own Details sheet also shows open punishments and lets you request one of 3 monthly Metastrike passes.",
    target: '[data-tour="tour-primary-card"] button[aria-label^="Details for"]',
    placement: 'top',
    foxState: 'lantern',
  },
  {
    id: 'my-sleep',
    title: 'Your calendar and 7-day timetable',
    description:
      'Open My Sleep to review your monthly check-in history, weekly bedtime schedule, and punishment progress. Edits to your own bedtime or timezone take 48 hours to apply.',
    target: '[data-tour="tour-my-sleep-desktop"]',
    desktopTarget: '[data-tour="tour-my-sleep-desktop"]',
    mobileTarget: '[data-tour="tour-my-sleep-mobile"]',
    placement: 'bottom',
    foxState: 'logo',
  },
  {
    id: 'push-notifications',
    title: 'Bedtime alerts and wake-up pings',
    description:
      'Tap the bell to turn on Web Push notifications for 30-minute wind-down reminders and overdue friend nags. You can also send a test ping or adjust personal and community alerts.',
    target: '[data-tour="tour-push-bell"]',
    placement: 'bottom',
    foxState: 'alert',
  },
] as const;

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
      top: Math.max(margin, Math.round((viewport.height - safeHeight) / 2)),
      left: Math.max(margin, Math.round((viewport.width - safeWidth) / 2)),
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
