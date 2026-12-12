#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

process.env.NODE_ENV = 'test';
process.env.PIN_SALT = process.env.PIN_SALT || 'test-salt-secret-12345';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-secret-at-least-32-chars-long-for-testing!!';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://placeholder.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'placeholder-anon-key';

const {
  ZC_GUIDED_TOUR_STEPS,
  computeTooltipPosition,
  resolveStepSelector,
} = await import('../src/lib/guidedTourSteps.ts');
const { GuidedTour } = await import('../src/components/GuidedTour.tsx');
const { RosterIntro } = await import('../src/components/RosterIntro.tsx');
const { MyScheduleModal } = await import('../src/components/MyScheduleModal.tsx');
const {
  getGuidedTourCompletionKey,
  hasCompletedGuidedTour,
  markGuidedTourCompleted,
  shouldAutoStartGuidedTour,
} = await import('../src/lib/guidedTourProgress.ts');

// 1. Step copywriting & metadata integrity
assert.ok(ZC_GUIDED_TOUR_STEPS.length >= 6, 'Guided tour defines a complete multi-step walkthrough');
const seenIds = new Set();
for (const step of ZC_GUIDED_TOUR_STEPS) {
  assert.ok(step.id.length > 0, 'Step id must be non-empty');
  assert.ok(!seenIds.has(step.id), `Duplicate step id: ${step.id}`);
  seenIds.add(step.id);
  assert.ok(step.title.trim().length > 0, `Step ${step.id} must have a title`);
  assert.ok(step.description.trim().length > 20, `Step ${step.id} must have feature copywriting`);
  assert.ok(step.target.trim().length > 0, `Step ${step.id} must declare a target selector`);
  assert.doesNotMatch(step.title, /—| -- /, `Step ${step.id} title must not contain em dashes`);
  assert.doesNotMatch(step.description, /—| -- /, `Step ${step.id} description must not contain em dashes`);
  assert.doesNotMatch(
    `${step.title} ${step.description}`,
    /\b(seamless|unlock|elevate|empower|revolutionary|cutting-edge|next-level|effortless)\b/i,
    `Step ${step.id} copywriting avoids generic buzzwords`
  );
}

const fullCopy = ZC_GUIDED_TOUR_STEPS.map((s) => `${s.title} ${s.description}`).join(' ');
for (const keyword of ['Overdue', 'Sleep Shield', 'Starred', 'Nag in Journal', 'Details', 'My Sleep', '48 hours', 'Web Push']) {
  assert.ok(fullCopy.includes(keyword), `Guided tour copywriting covers ${keyword}`);
}

// 2. Responsive target selector resolution
const clockStep = ZC_GUIDED_TOUR_STEPS.find((s) => s.id === 'shared-clock');
assert.ok(clockStep);
assert.equal(resolveStepSelector(clockStep, 390), '[data-tour="tour-header-brand"]');
assert.equal(resolveStepSelector(clockStep, 1280), '[data-tour="tour-clock-shield"]');

// 3. Tooltip positioning and viewport clamping
const centered = computeTooltipPosition(null, { width: 352, height: 240 }, { width: 1280, height: 800 });
assert.equal(centered.actualPlacement, 'center');
assert.ok(centered.left >= 12 && centered.top >= 12);

const bottomNavTarget = { top: 760, left: 130, width: 120, height: 56 };
const mobileAbove = computeTooltipPosition(bottomNavTarget, { width: 352, height: 230 }, { width: 390, height: 844 }, 'bottom');
assert.equal(mobileAbove.actualPlacement, 'top', 'Flips tooltip above bottom-pinned mobile targets');
assert.ok(mobileAbove.left >= 12 && mobileAbove.left + 352 <= 390 - 12, 'Clamps horizontally on 390px phone');
assert.ok(mobileAbove.top >= 12, 'Clamps top margin inside viewport');

const edgeRightTarget = { top: 120, left: 1320, width: 100, height: 44 };
const desktopClamped = computeTooltipPosition(edgeRightTarget, { width: 352, height: 240 }, { width: 1440, height: 900 }, 'bottom');
assert.ok(desktopClamped.left + 352 <= 1440 - 12, 'Clamps right edge inside 1440px viewport');
assert.ok(desktopClamped.arrowOffset >= 24 && desktopClamped.arrowOffset <= 352 - 24);

// 4. GuidedTour component rendering across closed, first, middle, and final steps
const closedMarkup = renderToStaticMarkup(
  createElement(GuidedTour, {
    steps: ZC_GUIDED_TOUR_STEPS,
    isOpen: false,
    currentStepIndex: 0,
    onStepChange() {},
    onSkip() {},
    onComplete() {},
  })
);
assert.equal(closedMarkup, '');

const firstStepMarkup = renderToStaticMarkup(
  createElement(GuidedTour, {
    steps: ZC_GUIDED_TOUR_STEPS,
    isOpen: true,
    currentStepIndex: 0,
    onStepChange() {},
    onSkip() {},
    onComplete() {},
  })
);
assert.match(firstStepMarkup, /role="dialog"/);
assert.match(firstStepMarkup, /Step 1 of 8/);
assert.match(firstStepMarkup, /Live bedtime roster/);
assert.match(firstStepMarkup, />Skip</);
assert.match(firstStepMarkup, /<button[^>]*disabled=""[^>]*>[\s\S]*Prev/);
assert.match(firstStepMarkup, />Next</);
assert.equal((firstStepMarkup.match(/min-h-\[44px\] min-w-\[44px\]/g) ?? []).length, 3);
assert.doesNotMatch(firstStepMarkup, /#FFFFFF|#000000|blue-500|indigo-600/i);

const middleStepMarkup = renderToStaticMarkup(
  createElement(GuidedTour, {
    steps: ZC_GUIDED_TOUR_STEPS,
    isOpen: true,
    currentStepIndex: 2,
    onStepChange() {},
    onSkip() {},
    onComplete() {},
  })
);
assert.match(middleStepMarkup, /Step 3 of 8/);
assert.doesNotMatch(middleStepMarkup, /<button[^>]*disabled=""[^>]*>[\s\S]*Prev/);
assert.match(middleStepMarkup, />Next</);

const lastIndex = ZC_GUIDED_TOUR_STEPS.length - 1;
const lastStepMarkup = renderToStaticMarkup(
  createElement(GuidedTour, {
    steps: ZC_GUIDED_TOUR_STEPS,
    isOpen: true,
    currentStepIndex: lastIndex,
    onStepChange() {},
    onSkip() {},
    onComplete() {},
  })
);
assert.match(lastStepMarkup, new RegExp(`Step ${ZC_GUIDED_TOUR_STEPS.length} of ${ZC_GUIDED_TOUR_STEPS.length}`));
assert.match(lastStepMarkup, />Done</);
assert.doesNotMatch(lastStepMarkup, />Next</);

// 5. Account Settings Modal (MyScheduleModal) Guided Tour trigger
const accountUser = {
  id: 'mem_tour_modal_fox',
  discord_username: 'Rowan',
  discord_handle: 'rowan_fox',
  journal_url: 'https://discord.com/channels/123/456',
  bedtime_local: '23:00',
  wake_time_local: '07:00',
  timezone: 'Asia/Kolkata',
  pending_bedtime_local: null,
  pending_wake_time_local: null,
  pending_timezone: null,
  pending_effective_at: null,
  role: 'member',
  is_active: true,
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
};
const accountMarkup = renderToStaticMarkup(
  createElement(MyScheduleModal, {
    isOpen: true,
    initialView: 'profile',
    onClose() {},
    viewerTimezone: 'Asia/Kolkata',
    async onRefreshRoster() {},
    currentUser: accountUser,
    onLogout() {},
    onStartTour() {},
  })
);
assert.match(accountMarkup, /Sleep schedule[\s\S]*Guided tour[\s\S]*Walk through the roster, check-ins, and alerts[\s\S]*Sign out/);

// 6. Member-scoped completion and card-before-tour sequence
const storageRows = new Map();
const memoryStorage = {
  getItem(key) {
    return storageRows.has(key) ? storageRows.get(key) : null;
  },
  setItem(key, value) {
    storageRows.set(key, value);
  },
};
const memberAKey = getGuidedTourCompletionKey('mem/alpha');
assert.equal(memberAKey, 'zcatchers_guided_tour_completed:mem%2Falpha');
assert.equal(hasCompletedGuidedTour('member-a', memoryStorage), false);
markGuidedTourCompleted('member-a', memoryStorage);
assert.equal(hasCompletedGuidedTour('member-a', memoryStorage), true);
assert.equal(hasCompletedGuidedTour('member-b', memoryStorage), false, 'Completion is scoped to a member');

const unavailableStorage = {
  getItem() {
    throw new Error('Storage unavailable');
  },
  setItem() {
    throw new Error('Storage unavailable');
  },
};
assert.equal(hasCompletedGuidedTour('member-a', unavailableStorage), false);
assert.doesNotThrow(() => markGuidedTourCompleted('member-a', unavailableStorage));

assert.equal(shouldAutoStartGuidedTour(false, 'member-a', null), false, 'Tour waits for onboarding card resolution');
assert.equal(shouldAutoStartGuidedTour(true, 'member-a', null), false, 'Tour waits for member progress to load');
assert.equal(
  shouldAutoStartGuidedTour(true, 'member-a', { memberId: 'member-a', completed: false }),
  true,
  'Uncompleted tour starts after onboarding is resolved'
);
assert.equal(
  shouldAutoStartGuidedTour(true, 'member-a', { memberId: 'member-a', completed: true }),
  false,
  'Completed tour does not auto-start'
);
assert.equal(
  shouldAutoStartGuidedTour(true, 'member-a', { memberId: 'member-b', completed: false }),
  false,
  'Stale progress for another member cannot start the tour'
);

// 7. Account Settings replay, card-first wiring, and absence of database migration
const rosterIntroMarkup = renderToStaticMarkup(
  createElement(RosterIntro, { foxState: 'lantern', summary: '2 winding down' })
);
assert.match(rosterIntroMarkup, /data-tour="tour-roster-intro"/);
assert.match(rosterIntroMarkup, />Roster<\/h1>/);
assert.match(rosterIntroMarkup, />2 winding down<\/p>/);

const onboardingCardSource = readFileSync(new URL('../src/components/UnifiedOnboardingCard.tsx', import.meta.url), 'utf8');
assert.match(onboardingCardSource, /Continue to guided tour/);
assert.match(onboardingCardSource, /onContinueToTour\(\)/);
assert.match(onboardingCardSource, /onResolved\?\.\(\)/);
assert.match(onboardingCardSource, /const isResolved = isDismissed \|\| isAutomaticallyDismissed/);

const schemaSql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
assert.doesNotMatch(schemaSql, /first_tour_status/);
assert.equal(existsSync(new URL('../supabase/migrations/20261211_guided_tour_flag.sql', import.meta.url)), false);
assert.equal(existsSync(new URL('../scripts/seed-first-tour-done.mjs', import.meta.url)), false);
assert.equal(existsSync(new URL('../src/app/api/members/tour/route.ts', import.meta.url)), false);

const rosterPrivacySource = readFileSync(new URL('../src/lib/rosterPrivacy.ts', import.meta.url), 'utf8');
assert.doesNotMatch(rosterPrivacySource, /first_tour_status/);

const livePage = readFileSync(new URL('../src/app/page.tsx', import.meta.url), 'utf8');
assert.match(livePage, /shouldAutoStartGuidedTour\(isOnboardingResolved, currentUser\.id, tourProgress\)/);
assert.match(livePage, /onContinueToTour=\{handleContinueToGuidedTour\}/);
assert.match(livePage, /onResolved=\{handleOnboardingResolved\}/);
assert.match(livePage, /onStartTour=\{startGuidedTour\}/);
assert.doesNotMatch(livePage, /first_tour_status|\/api\/members\/tour/);
assert.match(livePage, /<RosterIntro\b/);
assert.match(livePage, /<GuidedTour\b/);
assert.match(livePage, /data-tour="tour-quick-checkin"/);
assert.match(livePage, /data-tour="tour-roster-filter"/);

console.log('✅ Guided tour card sequence, local progress, Account Settings replay, and no-migration checks passed.');
