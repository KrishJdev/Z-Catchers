import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { DateTime } from 'luxon';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StatusBucket } from '../src/components/StatusBucket.tsx';
import { computeMemberState } from '../src/lib/sleepEngine.ts';

console.log('▶ Test Suite: Smart Status Bucket Folding by Default (Issue #64 / Jira ZC-30)');

const rootDir = process.cwd();
const statusBucketPath = path.join(rootDir, 'src', 'components', 'StatusBucket.tsx');
const pagePath = path.join(rootDir, 'src', 'app', 'page.tsx');

// ---------------------------------------------------------------------------
// Test 1: File Existence & Component Export
// ---------------------------------------------------------------------------
console.log('▶ Test 1: Verifying StatusBucket.tsx exists and exports valid component');
assert(fs.existsSync(statusBucketPath), 'StatusBucket.tsx component file must exist');

const statusBucketSource = fs.readFileSync(statusBucketPath, 'utf8');
assert(
  statusBucketSource.includes('export function StatusBucket') ||
    statusBucketSource.includes('export const StatusBucket'),
  'StatusBucket.tsx must export StatusBucket component'
);
console.log('  ✅ StatusBucket.tsx exists and exports valid React component.\n');

// ---------------------------------------------------------------------------
// Test 2: Golden Operating Rules & Design Token Compliance
// ---------------------------------------------------------------------------
console.log('▶ Test 2: Verifying Warm Dark design tokens and 44x44px mobile touch targets');

// Mobile touch target compliance (>= 44px min-h)
assert(
  statusBucketSource.includes('min-h-[44px]'),
  'StatusBucket toggle button must enforce min-h-[44px] for mobile touch accessibility'
);

// Warm Dark UI Tokens
assert(
  statusBucketSource.includes('bg-night-surface') && statusBucketSource.includes('border-night-border'),
  'Must use Warm Dark night surface and border tokens'
);
assert(
  statusBucketSource.includes('text-cream-primary') || statusBucketSource.includes('text-cream-secondary'),
  'Must use Warm Dark cream typography tokens'
);
assert(
  statusBucketSource.includes('bg-night-elevated'),
  'Must use Warm Dark night-elevated background token for pills and hover states'
);

// Tabular numbers for clean numeric layout
assert(
  statusBucketSource.includes('tabular-nums'),
  'Count pill must use tabular-nums to prevent layout jitter'
);
console.log('  ✅ Warm Dark tokens, tabular-nums, and 44px touch targets verified.\n');

// ---------------------------------------------------------------------------
// Test 3: Collapsed Header UX, Chevron Smooth Transitions, & Count Pill Phrasing
// ---------------------------------------------------------------------------
console.log('▶ Test 3: Verifying smooth chevron transitions and member count pill phrasing');

// Smooth CSS transitions on chevron
assert(
  statusBucketSource.includes('transition-transform') && statusBucketSource.includes('duration-200'),
  'Chevron icon must use transition-transform duration-200 for smooth 60fps accordion animation'
);
assert(
  statusBucketSource.includes('rotate-90') || statusBucketSource.includes('-rotate-90'),
  'Chevron icon must toggle rotation classes between collapsed and expanded states'
);

const renderBucket = (count, props = {}) => renderToStaticMarkup(createElement(StatusBucket, {
  id: 'overdue-past-bedtime', title: 'Overdue', count, ...props,
}, 'Member card'));
assert.match(renderBucket(1), /aria-expanded="true" aria-controls="bucket-content-overdue-past-bedtime"/);
assert.match(renderBucket(1), />1<span class="sr-only"> fox<\/span>/);
assert.match(renderBucket(2), />2<span class="sr-only"> foxes<\/span>/);
assert.match(renderBucket(2), /Member card/);
assert.doesNotMatch(renderBucket(2, { defaultExpanded: false }), /Member card/);
assert.equal(renderBucket(0), '');
assert.match(renderBucket(0, { showEmptyState: true }), /Every fox in this den is fast asleep/);

// Accessibility attributes (aria-expanded, aria-controls)
assert(
  statusBucketSource.includes('aria-expanded'),
  'Accordion trigger button must include aria-expanded attribute'
);
assert(
  statusBucketSource.includes('aria-controls'),
  'Accordion trigger button must link to content via aria-controls'
);
console.log('  ✅ Smooth chevron transitions, count pill phrasing, and a11y verified.\n');

// ---------------------------------------------------------------------------
// Test 4: Active Session User Override Preservation & Behavioral Tests
// ---------------------------------------------------------------------------
console.log('▶ Test 4: Verifying session persistence for accordion user overrides');

// Smoke checks: Source-level inspection for architectural guardrails
assert(
  statusBucketSource.includes('sessionStorage'),
  'StatusBucket must utilize sessionStorage to preserve user expand/collapse overrides during active session'
);
assert(
  statusBucketSource.includes("typeof window === 'undefined'"),
  'Must guard sessionStorage access for SSR and zero layout shift'
);
assert(
  statusBucketSource.includes('useIsomorphicLayoutEffect') ||
    statusBucketSource.includes('useLayoutEffect'),
  'StatusBucket must restore expansion state before paint via layout effect'
);
assert(
  !/useIsomorphicLayoutEffect\(\(\) => \{[^}]*saveBucketExpansion/.test(statusBucketSource),
  'Restoring a disclosure must never write the default over the saved override'
);
assert.match(statusBucketSource, /const handleToggle = \(\) => \{[^}]*saveBucketExpansion\(bucketKey, nextExpanded\)/,
  'The click must save the disclosure before a reload can interrupt rendering');
assert(
  !statusBucketSource.match(/setIsExpanded\([^)]*sessionStorage/),
  'setIsExpanded updater must remain pure without inline sessionStorage writes'
);

// Behavioral component & helper tests
const { getSavedBucketExpansion, saveBucketExpansion } = await import(
  '../src/components/StatusBucket.tsx'
);

// 4a. Behavioral test: SSR fallback when window is undefined
assert.strictEqual(
  getSavedBucketExpansion('nag-now', true),
  true,
  'Must return fallback when window is undefined during SSR (defaultExpanded=true)'
);
assert.strictEqual(
  getSavedBucketExpansion('awake', false),
  false,
  'Must return fallback when window is undefined during SSR (defaultExpanded=false)'
);
assert.doesNotThrow(
  () => saveBucketExpansion('nag-now', false),
  'saveBucketExpansion must be safe to call during SSR'
);

// 4b. Behavioral test: Client session storage interactions (toggle, remount, fallback)
const mockStorage = new Map();
global.window = {};
global.sessionStorage = {
  getItem: (key) => mockStorage.get(key) ?? null,
  setItem: (key, val) => mockStorage.set(key, String(val)),
  removeItem: (key) => mockStorage.delete(key),
  clear: () => mockStorage.clear(),
};

try {
  // Verify default state when no saved override exists
  assert.strictEqual(
    getSavedBucketExpansion('nag-now', true),
    true,
    'Unsaved bucket should honor defaultExpanded=true'
  );
  assert.strictEqual(
    getSavedBucketExpansion('awake', false),
    false,
    'Unsaved bucket should honor defaultExpanded=false'
  );

  // Toggle default-expanded bucket (Nag Now) from true -> false
  saveBucketExpansion('nag-now', false);
  assert.strictEqual(
    mockStorage.get('zc_bucket_nag-now_expanded'),
    'false',
    'Toggling nag-now should persist "false" into sessionStorage'
  );

  // Remount: verify saved state overrides defaultExpanded=true
  assert.strictEqual(
    getSavedBucketExpansion('nag-now', true),
    false,
    'Remounting nag-now must restore saved "false" override over defaultExpanded=true'
  );

  // Toggle default-collapsed bucket (Awake) from false -> true
  saveBucketExpansion('awake', true);
  assert.strictEqual(
    mockStorage.get('zc_bucket_awake_expanded'),
    'true',
    'Toggling awake should persist "true" into sessionStorage'
  );

  // Remount: verify saved state overrides defaultExpanded=false
  assert.strictEqual(
    getSavedBucketExpansion('awake', false),
    true,
    'Remounting awake must restore saved "true" override over defaultExpanded=false'
  );

  // 4c. Behavioral test: Graceful handling of sessionStorage errors (e.g. private browsing mode)
  global.sessionStorage.getItem = () => {
    throw new Error('QuotaExceededError: sessionStorage disabled');
  };
  global.sessionStorage.setItem = () => {
    throw new Error('QuotaExceededError: sessionStorage disabled');
  };

  assert.doesNotThrow(() => {
    const val = getSavedBucketExpansion('nag-now', true);
    assert.strictEqual(val, true, 'Must fall back to defaultExpanded when sessionStorage throws');
  }, 'getSavedBucketExpansion must not throw on storage access failure');

  assert.doesNotThrow(() => {
    const val = getSavedBucketExpansion('awake', false);
    assert.strictEqual(val, false, 'Must fall back to defaultExpanded when sessionStorage throws');
  }, 'getSavedBucketExpansion must not throw on storage access failure');

  assert.doesNotThrow(() => {
    saveBucketExpansion('nag-now', false);
  }, 'saveBucketExpansion must not throw on storage write failure');

} finally {
  delete global.window;
  delete global.sessionStorage;
}

console.log('  ✅ Session override persistence, behavioral remounts, and error handling verified.\n');

// ---------------------------------------------------------------------------
// Test 5: Dashboard Wiring & Passive vs Actionable Default Folding
// ---------------------------------------------------------------------------
console.log('▶ Test 5: Verifying page.tsx defaultExpanded configuration across all 4 buckets');
assert(fs.existsSync(pagePath), 'page.tsx must exist');

const pageSource = fs.readFileSync(pagePath, 'utf8');

// 1. Actionable Buckets: Overdue / Past Bedtime & Winding Down must be defaultExpanded={true}
const nagNowBlock = pageSource.match(/id="overdue-past-bedtime"\s+title="Overdue"[\s\S]*?defaultExpanded=\{([a-z]+)\}/);
assert(nagNowBlock, 'Overdue / Past Bedtime status bucket must specify defaultExpanded');
assert.strictEqual(
  nagNowBlock[1],
  'true',
  'Overdue / Past Bedtime bucket must be defaultExpanded={true} so overdue friends appear immediately'
);

const windingDownBlock = pageSource.match(/title="Winding Down"[\s\S]*?defaultExpanded=\{([a-z]+)\}/);
assert(windingDownBlock, 'Winding Down status bucket must specify defaultExpanded');
assert.strictEqual(
  windingDownBlock[1],
  'true',
  'Winding Down bucket must be defaultExpanded={true} for pre-bedtime accountability'
);

// 2. Passive Buckets: Awake & Sleeping must be defaultExpanded={false}
const awakeBlock = pageSource.match(/title="Awake"[\s\S]*?defaultExpanded=\{([a-z]+)\}/);
assert(awakeBlock, 'Awake status bucket must specify defaultExpanded');
assert.strictEqual(
  awakeBlock[1],
  'false',
  'Awake bucket must be defaultExpanded={false} to declutter passive daytime cards'
);

const sleepingBlock = pageSource.match(/title="Sleeping"[\s\S]*?defaultExpanded=\{([a-z]+)\}/);
assert(sleepingBlock, 'Sleeping status bucket must specify defaultExpanded');
assert.strictEqual(
  sleepingBlock[1],
  'false',
  'Sleeping bucket must be defaultExpanded={false} to declutter sleeping cards'
);

// 3. Accurate member count passing
assert(
  pageSource.includes('count={categorized.overdue.length}') || pageSource.includes('count={categorized.nagNow.length}'),
  'Overdue / Past Bedtime bucket must receive accurate categorized.overdue count'
);
assert(
  pageSource.includes('count={categorized.windingDown.length}'),
  'Winding Down bucket must receive accurate categorized.windingDown count'
);
assert(
  pageSource.includes('count={categorized.awake.length}'),
  'Awake bucket must receive accurate categorized.awake count'
);
assert(
  pageSource.includes('count={categorized.sleeping.length}'),
  'Sleeping bucket must receive accurate categorized.sleeping count'
);
assert.deepEqual([...pageSource.matchAll(/<StatusBucket\s+id="([^"]+)"/g)].map(match => match[1]),
  ['overdue-past-bedtime', 'winding-down', 'awake', 'sleeping']);
assert.match(pageSource, /for \(const member of displayedMembers\)/);
assert.match(pageSource, /const overdueFriends = categorized\.overdue\.filter/);
assert.match(pageSource, /const windingDownFriends = categorized\.windingDown\.filter/);
assert.match(pageSource, /aria-label="Filter roster"[\s\S]*aria-pressed=\{\(tourNeedsRoster \? 'all' : buddyFilter\) === filter\}/);
assert.match(pageSource, /sessionStorage\.getItem\(STORAGE_KEY_ROSTER_FILTER\)/);
assert.match(pageSource, /selectRosterFilter\('all'\)[\s\S]*Show All Members/);
console.log('  ✅ Actionable buckets expanded, passive buckets folded by default, and counts wired.\n');

// ---------------------------------------------------------------------------
// Test 6: Sleep Engine Integration & Status Categorization
// ---------------------------------------------------------------------------
console.log('▶ Test 6: Verifying sleepEngine status evaluation integration for bucketing');

// Mock members
const baseMember = {
  id: 'member-1',
  discord_id: '1234567890',
  discord_username: 'SnoozyFox',
  bedtime_local: '23:00',
  timezone: 'America/New_York',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// 1. Daytime awake -> AWAKE bucket (should fold into collapsed Awake bucket)
const daytimeNow = DateTime.fromISO('2026-11-14T14:00:00', { zone: 'America/New_York' }).toUTC();
const awakeState = computeMemberState(baseMember, 'America/New_York', daytimeNow);
assert.strictEqual(awakeState.bucket, 'AWAKE', 'Daytime member should be in AWAKE bucket');

// 2. 30 mins before bedtime -> WINDING_DOWN bucket (should surface in expanded Winding Down bucket)
const windDownNow = DateTime.fromISO('2026-11-14T22:30:00', { zone: 'America/New_York' }).toUTC();
const windDownState = computeMemberState(baseMember, 'America/New_York', windDownNow);
assert.strictEqual(windDownState.bucket, 'WINDING_DOWN', 'Member 30m before bedtime should be in WINDING_DOWN bucket');

// 3. 15 mins after bedtime without check-in -> BEDTIME_NOW bucket (should surface in expanded Nag Now bucket)
const nagNowTime = DateTime.fromISO('2026-11-14T23:15:00', { zone: 'America/New_York' }).toUTC();
const nagNowState = computeMemberState(baseMember, 'America/New_York', nagNowTime);
assert.strictEqual(nagNowState.bucket, 'BEDTIME_NOW', 'Overdue member should be in BEDTIME_NOW bucket for Nag Now');

// 4. In-bed early check-in or asleep -> SLEEPING bucket (should fold into collapsed Sleeping bucket)
const inBedMember = { ...baseMember, is_in_bed: true };
const sleepingState = computeMemberState(inBedMember, 'America/New_York', daytimeNow);
assert.strictEqual(sleepingState.bucket, 'SLEEPING', 'Checked-in member should be in SLEEPING bucket');

console.log('  ✅ Sleep engine categorization cleanly separates active vs passive status buckets.\n');

console.log('🎉 All Smart Status Bucket Folding tests passed successfully! 🦊💤');
