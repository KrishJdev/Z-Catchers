import assert from 'assert';
import { DateTime } from 'luxon';
import fs from 'fs';
import path from 'path';
import { computeMemberState } from '../src/lib/sleepEngine.ts';

console.log('🧪 Starting Wake-Up Nag Notification & Awake Status Authorization Verification...\n');

// Mock member in GMT+05:30 with 23:00 Bedtime & 07:00 Wake Time
const mockMember = {
  id: 'test-afnan-id',
  discord_username: 'Afnan',
  discord_handle: 'afnan#1234',
  avatar_url: null,
  journal_url: 'https://discord.com/channels/123456789/987654321',
  bedtime_local: '23:00',
  wake_time_local: '07:00',
  timezone: 'GMT+05:30',
  role: 'member',
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

// -------------------------------------------------------------
// 1. Sleep Engine: isPastWakeTime and Sleep Shield State Transitions
// -------------------------------------------------------------
console.log('--- 1. Sleep Engine: isPastWakeTime & Sleep Shield Evaluation ---');

// Night date: 2026-11-12
// At 03:00 AM on 2026-11-13 (4 hours before 07:00 AM wake time)
const midSleepUtc = DateTime.fromISO('2026-11-13T03:00:00', { zone: 'UTC+05:30' }).toUTC();

const stateMidSleep = computeMemberState(
  { ...mockMember, is_in_bed: true, is_woke_up: false },
  'GMT+05:30',
  midSleepUtc
);

assert.strictEqual(stateMidSleep.bucket, 'SLEEPING', 'Member is in SLEEPING bucket during night sleep');
assert.strictEqual(stateMidSleep.isPastWakeTime, false, 'isPastWakeTime must be false before 07:00 AM');
assert.strictEqual(stateMidSleep.isSleepShieldActive, true, 'Sleep Shield must be active before wake time');
console.log('✅ PASSED: Member before wake time has isPastWakeTime = false and active Sleep Shield.');

// At 07:15 AM on 2026-11-13 (15 minutes PAST 07:00 AM wake time, in bed, not yet woke up)
const pastWakeUtc = DateTime.fromISO('2026-11-13T07:15:00', { zone: 'UTC+05:30' }).toUTC();

const statePastWake = computeMemberState(
  { ...mockMember, is_in_bed: true, is_woke_up: false },
  'GMT+05:30',
  pastWakeUtc
);

assert.strictEqual(statePastWake.bucket, 'SLEEPING', 'Member still in bed remains in SLEEPING bucket');
assert.strictEqual(statePastWake.isPastWakeTime, true, 'isPastWakeTime must be true after 07:00 AM');
assert.strictEqual(statePastWake.isSleepShieldActive, false, 'Sleep Shield must deactivate once wake time passes');
assert.strictEqual(statePastWake.needsWakeUpLog, true, 'needsWakeUpLog must be true when past wake time without check-out');
assert(statePastWake.statusText.includes('Past Wake Time'), 'Status text must show Past Wake Time');
console.log('✅ PASSED: Member past wake time has isPastWakeTime = true and Sleep Shield deactivated.');

// (a) At 08:30 AM on 2026-11-13 (90 minutes PAST 07:00 AM wake time, in bed, not yet woke up)
const wakePlus90mUtc = DateTime.fromISO('2026-11-13T08:30:00', { zone: 'UTC+05:30' }).toUTC();
const stateWakePlus90m = computeMemberState(
  { ...mockMember, is_in_bed: true, is_woke_up: false },
  'GMT+05:30',
  wakePlus90mUtc
);

assert.strictEqual(stateWakePlus90m.bucket, 'SLEEPING', 'Sleeping member 90 minutes past wake time remains in SLEEPING bucket');
assert.strictEqual(stateWakePlus90m.status, 'SLEEPING', 'Sleeping member 90 minutes past wake time has SLEEPING status');
assert.strictEqual(stateWakePlus90m.isPastWakeTime, true, 'isPastWakeTime must be true 90 minutes after wake time');
assert.strictEqual(stateWakePlus90m.needsWakeUpLog, true, 'needsWakeUpLog must be true so wake-up action remains available');
assert.strictEqual(stateWakePlus90m.isSleepShieldActive, false, 'Sleep Shield must deactivate once wake time passes');
assert.strictEqual(stateWakePlus90m.isOverdue, false, 'Sleeping member is not overdue');
assert(stateWakePlus90m.statusText.includes('Past Wake Time'), 'Status text must show Past Wake Time');
console.log('✅ PASSED: (a) Sleeping user 90 minutes past scheduled wake_time still shows as sleeping with wake-up action available.');

// (b) Overdue transition: At 06:59 AM (1 minute before wake time) vs 07:01 AM (1 minute after wake time)
const wakeMinus1mUtc = DateTime.fromISO('2026-11-13T06:59:00', { zone: 'UTC+05:30' }).toUTC();
const stateOverdueBeforeWake = computeMemberState(
  { ...mockMember, is_in_bed: false, is_woke_up: false },
  'GMT+05:30',
  wakeMinus1mUtc
);
assert.strictEqual(stateOverdueBeforeWake.bucket, 'BEDTIME_NOW', 'Overdue member before wake time is in BEDTIME_NOW bucket');
assert.strictEqual(stateOverdueBeforeWake.status, 'OVERDUE_NAG_NOW', 'Overdue member before wake time has OVERDUE_NAG_NOW status');
assert.strictEqual(stateOverdueBeforeWake.isOverdue, true, 'isOverdue must be true before wake time');

const wakePlus1mUtc = DateTime.fromISO('2026-11-13T07:01:00', { zone: 'UTC+05:30' }).toUTC();
const stateOverdueAfterWake = computeMemberState(
  { ...mockMember, is_in_bed: false, is_woke_up: false },
  'GMT+05:30',
  wakePlus1mUtc
);
assert.strictEqual(stateOverdueAfterWake.bucket, 'AWAKE', 'Overdue member 1 minute past wake time automatically becomes AWAKE');
assert.strictEqual(stateOverdueAfterWake.status, 'AWAKE', 'Overdue member 1 minute past wake time has AWAKE status');
assert.strictEqual(stateOverdueAfterWake.isOverdue, false, 'isOverdue must be false once wake time passes');
assert.strictEqual(stateOverdueAfterWake.needsWakeUpLog, false, 'needsWakeUpLog must be false for user who never checked in');
assert.strictEqual(stateOverdueAfterWake.isSleepShieldActive, false, 'isSleepShieldActive is false for awake member');
assert(stateOverdueAfterWake.statusText.startsWith('Awake'), 'Status text must show Awake for upcoming cycle');
console.log('✅ PASSED: (b) Overdue user 1 minute past scheduled wake_time automatically becomes awake.');

// At 07:15 AM when member has logged wake-up
const stateLoggedWakeUp = computeMemberState(
  { ...mockMember, is_in_bed: false, is_woke_up: true },
  'GMT+05:30',
  pastWakeUtc
);

assert.strictEqual(stateLoggedWakeUp.bucket, 'AWAKE', 'Member who logged wake-up is in AWAKE bucket');
assert.strictEqual(stateLoggedWakeUp.needsWakeUpLog, false, 'needsWakeUpLog is false when awake');
assert.strictEqual(stateLoggedWakeUp.isSleepShieldActive, false, 'Sleep Shield is inactive when awake');
console.log('✅ PASSED: Member who woke up is AWAKE and does not require wake-up nag.');

// -------------------------------------------------------------
// 2. MemberCard Authorization & Action Guardrail Verification
// -------------------------------------------------------------
console.log('\n--- 2. MemberCard Component Authorization Guardrails ---');

const memberCardPath = path.join(process.cwd(), 'src/components/MemberCard.tsx');
const memberCardContent = fs.readFileSync(memberCardPath, 'utf8');

// Ensure Wake Up Nag button is defined
assert(
  memberCardContent.includes('Wake Up Nag'),
  'MemberCard must render "Wake Up Nag" action'
);
assert(
  memberCardContent.includes("handleSendNagNotif('wake_up')") &&
    memberCardContent.includes('JSON.stringify({ target_member_id: member.id, type })'),
  'MemberCard must pass type: wake_up through the shared nag handler'
);

// Verify that for non-viewers (!isViewer), Wake Up (Undo) is NOT displayed
const elseBranchIndex = memberCardContent.indexOf("bucket === 'SLEEPING'");
assert(elseBranchIndex !== -1, "MemberCard must handle bucket === 'SLEEPING'");

// Non-viewers must see Wake Up Nag when past wake time, and Shield On otherwise
assert(
  memberCardContent.includes('state.isPastWakeTime && canSendPushNag ?') &&
    memberCardContent.includes('const canSendPushNag = Boolean(currentMemberId) && !isViewer;'),
  'MemberCard must offer Wake Up Nag after wake time to signed-in peers only'
);

// Verify check-in banner is viewer-only
assert(
  memberCardContent.includes("isViewer && isInBed && bucket === 'SLEEPING'"),
  'Sleeping check-in banner with Undo must be strictly restricted to the viewer (isViewer)'
);

// Structural check: Ensure all "☀️ I Woke Up" controls are guarded by isViewer
const wakeUpMatches = [...memberCardContent.matchAll(/☀️ I Woke Up/g)];
assert(wakeUpMatches.length > 0, 'MemberCard must contain at least one "☀️ I Woke Up" button');

const sleepingBlock = memberCardContent.slice(
  memberCardContent.indexOf("bucket === 'SLEEPING'"),
  memberCardContent.indexOf("{bucket === 'AWAKE'")
);
assert(
  sleepingBlock.includes('{isViewer ?') && sleepingBlock.indexOf('☀️ I Woke Up') > sleepingBlock.indexOf('{isViewer ?'),
  'SLEEPING bucket "☀️ I Woke Up" control must be nested within the isViewer branch'
);

assert(
  memberCardContent.includes('isViewer && state.needsWakeUpLog'),
  'AWAKE row "☀️ I Woke Up" action must be guarded by isViewer && state.needsWakeUpLog'
);
console.log('✅ PASSED: MemberCard strictly protects awake status and displays Wake Up Nag for past wake times.');

// -------------------------------------------------------------
// 3. Nag Notification API: Wake-Up Support Verification
// -------------------------------------------------------------
console.log('\n--- 3. Nag Notification API: Wake-Up Endpoint Logic ---');

const nagRoutePath = path.join(process.cwd(), 'src/app/api/members/nag-notif/route.ts');
const nagRouteContent = fs.readFileSync(nagRoutePath, 'utf8');

assert(
  nagRouteContent.includes("type === 'wake_up'") || nagRouteContent.includes("type = 'bedtime'"),
  'nag-notif route must parse type parameter'
);
assert(
  nagRouteContent.includes('isPastWakeTime'),
  'nag-notif route must check targetState.isPastWakeTime for wake-up reminders'
);
assert(
  nagRouteContent.includes('MANUAL_NAG:${helperKey}') && !nagRouteContent.includes('MANUAL_NAG:WAKE_UP'),
  'nag-notif route must use its shared claim key for wake-up nags'
);
assert(
  nagRouteContent.includes('Rise and Shine'),
  'nag-notif route must dispatch appropriate morning push notification'
);
assert(
  nagRouteContent.includes('You cannot send a nag notification to yourself.'),
  'nag-notif route strictly prevents self-nagging'
);
console.log('✅ PASSED: nag-notif route fully supports wake-up nags with time validation and anti-spam.');

// -------------------------------------------------------------
// 4. Five-minute cooldown and in-button countdown
// -------------------------------------------------------------
console.log('\n--- 4. Five-minute cooldown and in-button countdown ---');

// Server-side cooldown validation
assert(
  nagRouteContent.includes("rpc('claim_manual_nag'"),
  'nag-notif route must use the database cooldown claim tested in test-nightly-strike-transaction'
);
assert(
  nagRouteContent.includes('cooldownSeconds') && nagRouteContent.includes('cooldownMinutes'),
  'nag-notif route must return remaining cooldownSeconds and cooldownMinutes in JSON payload'
);
assert(
  nagRouteContent.includes('status: 429'),
  'nag-notif route must return HTTP 429 when sender is within the five-minute cooldown window'
);

// Client-side button countdown validation in MemberCard
assert(
  memberCardContent.includes('nagCooldownSeconds'),
  'MemberCard must track nagCooldownSeconds state'
);
assert(
  memberCardContent.includes('formatNagCooldown'),
  'MemberCard must implement countdown formatter for button text'
);
assert(
  memberCardContent.includes('Nag in {formatNagCooldown(nagCooldownSeconds)}'),
  'MemberCard must show live countdown directly inside the nag button itself'
);
assert(
  memberCardContent.includes('nag_cooldown_v2_') &&
    memberCardContent.includes('const cooldown = retrySeconds(data.cooldownSeconds)') &&
    memberCardContent.includes('if (data.rateLimited && cooldown) startNagCooldown(cooldown);') &&
    memberCardContent.match(/disabled=\{reminderBlocked \|\| isSendingNagNotif \|\| nagCooldownSeconds > 0\}/g)?.length === 3,
  'Both bedtime actions and wake-up must use the same versioned timer and apply exact server retry seconds'
);
console.log('✅ PASSED: All reminder actions share the five-minute cooldown countdown.');

console.log('\n🎉 ALL WAKE-UP NAG & AWAKE STATUS TESTS PASSED SUCCESSFULLY! ☀️⏰🦊\n');
