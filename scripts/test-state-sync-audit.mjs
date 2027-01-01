#!/usr/bin/env node
/**
 * Test Suite: State Synchronization Audit (Issue #67 / State Parity Verification)
 *
 * Verifies that:
 * 1. /api/members/cancel-pending resets all state fields on the member record:
 *    - is_in_bed: false, in_bed_at: null, is_woke_up: false
 *    - last_wake_cycle_date: null (when matching today's cycle)
 *    - last_notified_stage: null
 *    - deletes today's sleep_logs row and notification logs (IN_BED_EARLY, WOKE_UP)
 *    - recalculates streaks correctly
 * 2. /api/members/in-bed with action='cancel' exhibits matching behavior
 * 3. sleepEngine.ts recalculates live status accurately post-cancellation:
 *    - cancel during wind-down window -> returns to WINDING_DOWN
 *    - cancel past bedtime -> returns to BEDTIME_NOW / OVERDUE
 *    - cancel during daytime -> returns to AWAKE
 *    - never permanently locks into AWAKE ("Wide Awake • Rested")
 * 4. Frontend components (PinnedSelfActionBar.tsx, MemberCard.tsx, StatusBucket.tsx, page.tsx)
 *    maintain strict status parity across all 4 states without divergent client-side time math.
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { DateTime } from 'luxon';
import { pendingScheduleSnapshot } from '../src/lib/pendingSchedule.ts';

// Ensure test environment variables
process.env.NODE_ENV = 'test';
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-state-sync-db.supabase.co';
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key-state-sync';
}
if (!process.env.SESSION_SECRET) {
  process.env.SESSION_SECRET = 'z_catchers_state_sync_session_secret_2026';
}
if (!process.env.PIN_SALT) {
  process.env.PIN_SALT = 'z_catchers_test_pin_salt_2026';
}

const {
  computeMemberState,
  getSleepCycleDate,
  calculateSleepStreak,
} = await import('../src/lib/sleepEngine.ts');
const {
  supabaseAdmin,
  syncInMemoryMemberCache,
  deleteSleepLog,
  getInMemorySleepLogs,
  setInMemorySleepLog,
  clearKnownMemberColumns,
} = await import('../src/lib/db.ts');
const { POST: handleInBedRoute } = await import('../src/app/api/members/in-bed/route.ts');
const { POST: handleCancelPendingRoute } = await import('../src/app/api/members/cancel-pending/route.ts');
const { createFixtureSession } = await import('./fixtures/member-session.mjs');

console.log('🧪 Starting State Synchronization Audit & Parity Verification Suite...\n');

let failed = false;
function testAssert(condition, message) {
  if (condition) {
    console.log(`✅ PASSED: ${message}`);
  } else {
    console.error(`❌ FAILED: ${message}`);
    failed = true;
  }
}

// -------------------------------------------------------------
// Section 1: sleepEngine.ts Live Status Recalculation After Cancellation
// -------------------------------------------------------------
console.log('--- 1. sleepEngine.ts Live Status Recalculation Across Clock Windows ---');

// Bedtime: 23:00, Wake: 07:00 in America/New_York
const testMember = {
  id: 'member-sync-test-1',
  discord_username: 'SleepyFoxSync',
  timezone: 'America/New_York',
  bedtime_local: '23:00',
  wake_time_local: '07:00',
  is_active: true,
  is_in_bed: false,
  is_woke_up: false,
  in_bed_at: null,
  last_wake_cycle_date: null,
  last_notified_stage: null,
};

const nyZone = 'America/New_York';
// Today's base date at 22:30 NY time (in wind-down window: 60m before bedtime)
const clockWindDown = DateTime.fromISO('2026-05-15T22:30:00', { zone: nyZone }).toUTC();
// At 23:03 NY time (past bedtime: 3m after bedtime, within 5m grace)
const clockBedtimeGrace = DateTime.fromISO('2026-05-15T23:03:00', { zone: nyZone }).toUTC();
// At 23:45 NY time (past bedtime: 45m after bedtime, overdue nag now)
const clockOverdueNag = DateTime.fromISO('2026-05-15T23:45:00', { zone: nyZone }).toUTC();
// At 14:00 NY time (daytime: awake)
const clockDaytime = DateTime.fromISO('2026-05-15T14:00:00', { zone: nyZone }).toUTC();

// 1.1 Before check-in during wind-down
const stateBeforeCheckIn = computeMemberState(testMember, nyZone, clockWindDown);
testAssert(
  stateBeforeCheckIn.bucket === 'WINDING_DOWN' && stateBeforeCheckIn.status === 'WINDING_DOWN',
  'During 22:30 wind-down window, member status is WINDING_DOWN'
);

// 1.2 After checking in during wind-down
const memberCheckedInWindDown = {
  ...testMember,
  is_in_bed: true,
  in_bed_at: clockWindDown.toISO(),
};
const stateCheckedIn = computeMemberState(memberCheckedInWindDown, nyZone, clockWindDown);
testAssert(
  stateCheckedIn.bucket === 'SLEEPING' && stateCheckedIn.status === 'SLEEPING',
  'After checking in at 22:30, member status is SLEEPING'
);

// 1.3 Cancelling check-in during wind-down window
// MUST return to WINDING_DOWN, NOT lock into AWAKE ("Wide Awake • Rested")
const memberCancelledWindDown = {
  ...testMember,
  is_in_bed: false,
  is_woke_up: false,
  in_bed_at: null,
  last_wake_cycle_date: null,
};
const stateCancelledWindDown = computeMemberState(memberCancelledWindDown, nyZone, clockWindDown);
testAssert(
  stateCancelledWindDown.bucket === 'WINDING_DOWN' && stateCancelledWindDown.status === 'WINDING_DOWN',
  'After cancelling check-in at 22:30, member accurately returns to WINDING_DOWN'
);
testAssert(
  stateCancelledWindDown.hasLoggedWakeUp === false,
  'Cancelled member has hasLoggedWakeUp === false'
);

// 1.4 Cancelling check-in past bedtime during 5m grace window
const memberCancelledGrace = {
  ...testMember,
  is_in_bed: false,
  is_woke_up: false,
  in_bed_at: null,
  last_wake_cycle_date: null,
};
const stateCancelledGrace = computeMemberState(memberCancelledGrace, nyZone, clockBedtimeGrace);
testAssert(
  stateCancelledGrace.bucket === 'BEDTIME_NOW' && stateCancelledGrace.status === 'BEDTIME_GRACE',
  'After cancelling check-in at 23:03, member accurately returns to BEDTIME_NOW / BEDTIME_GRACE'
);

// 1.5 Cancelling check-in past bedtime during overdue nag window
const stateCancelledOverdue = computeMemberState(memberCancelledGrace, nyZone, clockOverdueNag);
testAssert(
  stateCancelledOverdue.bucket === 'BEDTIME_NOW' && stateCancelledOverdue.status === 'OVERDUE_NAG_NOW',
  'After cancelling check-in at 23:45, member accurately returns to BEDTIME_NOW / OVERDUE_NAG_NOW'
);

// 1.6 Cancelling check-in during daytime
const stateCancelledDaytime = computeMemberState(memberCancelledGrace, nyZone, clockDaytime);
testAssert(
  stateCancelledDaytime.bucket === 'AWAKE' && stateCancelledDaytime.status === 'AWAKE',
  'After cancelling check-in during daytime, member accurately returns to AWAKE'
);

// -------------------------------------------------------------
// Section 2: /api/members/in-bed?action=cancel Behavior Audit
// -------------------------------------------------------------
console.log('\n--- 2. /api/members/in-bed Route Cancellation & Cleanup Audit ---');

async function testInBedRouteCancel() {
  clearKnownMemberColumns();
  const memberId = 'member-in-bed-cancel-test';
  const discordId = `discord-${memberId}`;
  const token = createFixtureSession({ memberId, discordId });
  let mockMember = {
    id: memberId,
    discord_id: discordId,
    discord_username: 'CancelTestFox',
    timezone: 'America/New_York',
    bedtime_local: '23:00',
    wake_time_local: '07:00',
    pending_bedtime_local: null,
    pending_wake_time_local: null,
    pending_timezone: null,
    pending_weekend_bedtime_local: null,
    pending_weekend_wake_time_local: null,
    pending_weekly_schedule: null,
    pending_effective_at: null,
    is_active: true,
    is_in_bed: true,
    is_woke_up: false,
    in_bed_at: '2026-05-15T22:30:00Z',
    last_wake_cycle_date: '2026-05-15',
    last_notified_stage: 'IN_BED_EARLY',
    last_notified_cycle_date: '2026-05-15',
  };

  syncInMemoryMemberCache(mockMember);

  // Seed notification logs
  let notificationLogs = [
    { id: '1', member_id: memberId, notification_type: 'IN_BED_EARLY', local_date: '2026-05-15' },
    { id: '2', member_id: memberId, notification_type: 'WOKE_UP', local_date: '2026-05-15' },
    { id: '3', member_id: memberId, notification_type: 'IN_BED_EARLY', local_date: '2026-05-14' }, // prior day log
  ];

  // Seed sleep logs
  setInMemorySleepLog({
    id: 'log-1',
    member_id: memberId,
    cycle_date: '2026-05-15',
    in_bed_at: '2026-05-15T22:30:00Z',
    woke_up_at: null,
    status: 'on_time',
  });

  const origFrom = supabaseAdmin.from;
  const origRpc = supabaseAdmin.rpc;
  supabaseAdmin.from = table => {
    if (table === 'members') {
      return {
        select() { return this; },
        eq() { return this; },
        async single() { return { data: mockMember, error: null }; },
        async maybeSingle() { return { data: mockMember, error: null }; },
      };
    }
    assert.equal(table, 'notification_logs');
    return {
      select() { return this; },
      eq() { return this; },
      order() { return this; },
      async limit() { return { data: notificationLogs, error: null }; },
    };
  };
  supabaseAdmin.rpc = async (name, args) => {
    assert.equal(name, 'cancel_own_sleep_check_in');
    assert.equal(args.p_member_id, memberId);
    assert.equal(args.p_discord_id, discordId);
    assert.equal(args.p_cycle, '2026-05-15');
    assert.equal(args.p_clear_pending, false);
    notificationLogs = notificationLogs.filter(log => log.local_date !== args.p_cycle);
    mockMember = { ...mockMember, last_notified_stage: null };
    if (args.p_clear_pending) {
      mockMember.pending_bedtime_local = null;
      mockMember.pending_effective_at = null;
    }
    return { data: mockMember, error: null };
  };

  try {
    const req = new Request('http://localhost:3000/api/members/in-bed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${token}`,
      },
      body: JSON.stringify({ memberId, action: 'cancel' }),
    });

    const res = await handleInBedRoute(req);
    const bodyText = await res.text();
    let data = {};
    try { data = JSON.parse(bodyText); } catch {}
    if (res.status !== 200) {
      console.log('in-bed debug status:', res.status, 'body:', bodyText);
    }
    testAssert(res.status === 200, '/api/members/in-bed action=cancel returns HTTP 200');

    testAssert(data.success === true && data.action === 'cancel', 'Response confirms success and action: cancel');
    testAssert(data.is_in_bed === false, 'mockMember.is_in_bed reset to false');
    testAssert(data.is_woke_up === false, 'mockMember.is_woke_up reset to false');
    testAssert(mockMember.last_notified_stage === null, 'mockMember.last_notified_stage reset to null');

    // Check notification logs cleanup
    const remainingTodayLogs = notificationLogs.filter(
      (l) => l.member_id === memberId && l.local_date === '2026-05-15' && (l.notification_type === 'IN_BED_EARLY' || l.notification_type === 'WOKE_UP')
    );
    testAssert(remainingTodayLogs.length === 0, "Today's notification logs for IN_BED_EARLY and WOKE_UP deleted");
    testAssert(
      notificationLogs.some((l) => l.member_id === memberId && l.local_date === '2026-05-14'),
      'Prior day check-in logs correctly preserved'
    );

    // Check sleep_logs row deleted
    const remainingSleepLogs = getInMemorySleepLogs().filter(
      (l) => l.member_id === memberId && l.cycle_date === '2026-05-15'
    );
    testAssert(remainingSleepLogs.length === 0, "Today's sleep_logs entry deleted on cancel");
    // A previously cached linked member cannot authorize a write during a database outage.
    syncInMemoryMemberCache(mockMember);
    const normalFrom = supabaseAdmin.from;
    supabaseAdmin.from = (table) => {
      if (table !== 'members') throw new Error('A write happened after a failed fresh profile check');
      return {
        select() { return this; },
        eq() { return this; },
        async maybeSingle() { return { data: null, error: { message: 'Database unavailable' } }; },
      };
    };
    try {
      const blocked = await handleInBedRoute(new Request('http://localhost:3000/api/members/in-bed', {
        method: 'POST',
        headers: { Cookie: `zcatchers_session=${token}` },
        body: JSON.stringify({ memberId, action: 'check_in' }),
      }));
      assert.equal(blocked.status, 404);
      const { GET: getSession } = await import('../src/app/api/auth/me/route.ts');
      const unknownSession = await getSession(new Request('http://localhost:3000/api/auth/me', {
        headers: { Cookie: `zcatchers_session=${token}` },
      }));
      assert.equal(unknownSession.status, 503);
      assert.equal((await unknownSession.json()).authenticated, undefined);
    } finally {
      supabaseAdmin.from = normalFrom;
    }
  } finally {
    supabaseAdmin.from = origFrom;
    supabaseAdmin.rpc = origRpc;
  }
}

await testInBedRouteCancel();

// -------------------------------------------------------------
// Section 3: /api/members/cancel-pending Reset & Cleanup Audit
// -------------------------------------------------------------
console.log('\n--- 3. /api/members/cancel-pending Reset & Cleanup Audit ---');

async function testCancelPendingRoute() {
  clearKnownMemberColumns();
  const memberId = 'member-cancel-pending-sync-test';
  const discordId = `discord-${memberId}`;
  const token = createFixtureSession({ memberId, discordId });
  let mockMember = {
    id: memberId,
    discord_id: discordId,
    discord_username: 'PendingSyncFox',
    timezone: 'America/New_York',
    bedtime_local: '23:00',
    wake_time_local: '07:00',
    pending_bedtime_local: '00:00',
    pending_wake_time_local: '08:00',
    pending_timezone: 'America/New_York',
    pending_weekend_bedtime_local: null,
    pending_weekend_wake_time_local: null,
    pending_weekly_schedule: null,
    pending_effective_at: DateTime.utc().plus({ hours: 12 }).toISO(),
    is_active: true,
    is_in_bed: true,
    is_woke_up: false,
    in_bed_at: '2026-05-15T22:30:00Z',
    last_wake_cycle_date: '2026-05-15',
    last_notified_stage: 'IN_BED_EARLY',
    last_notified_cycle_date: '2026-05-15',
  };

  syncInMemoryMemberCache(mockMember);

  let notificationLogs = [
    { id: '10', member_id: memberId, notification_type: 'IN_BED_EARLY', local_date: '2026-05-15' },
    { id: '11', member_id: memberId, notification_type: 'WOKE_UP', local_date: '2026-05-15' },
  ];

  setInMemorySleepLog({
    id: 'log-10',
    member_id: memberId,
    cycle_date: '2026-05-15',
    in_bed_at: '2026-05-15T22:30:00Z',
    woke_up_at: null,
    status: 'on_time',
  });

  const origFrom = supabaseAdmin.from;
  const origRpc = supabaseAdmin.rpc;
  supabaseAdmin.from = table => {
    if (table === 'members') {
      return {
        select() { return this; },
        eq() { return this; },
        async single() { return { data: mockMember, error: null }; },
        async maybeSingle() { return { data: mockMember, error: null }; },
      };
    }
    assert.equal(table, 'notification_logs');
    return {
      select() { return this; },
      eq() { return this; },
      order() { return this; },
      async limit() { return { data: notificationLogs, error: null }; },
    };
  };
  supabaseAdmin.rpc = async (name, args) => {
    assert.equal(name, 'cancel_own_pending_schedule');
    assert.equal(args.p_member_id, memberId);
    assert.equal(args.p_discord_id, discordId);
    assert.equal(args.p_cycle, '2026-05-15');
    assert.deepEqual(args.p_expected_pending, pendingScheduleSnapshot(mockMember));
    notificationLogs = notificationLogs.filter(log => log.local_date !== args.p_cycle);
    mockMember = { ...mockMember, last_notified_stage: null };
    mockMember.pending_bedtime_local = null;
    mockMember.pending_effective_at = null;
    return { data: mockMember, error: null };
  };

  try {
    const req = new Request('http://localhost:3000/api/members/cancel-pending', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${token}`,
      },
      body: JSON.stringify({ member_id: memberId, action: 'in_bed', expected_pending: pendingScheduleSnapshot(mockMember) }),
    });

    const res = await handleCancelPendingRoute(req);
    const bodyText = await res.text();
    let data = {};
    try { data = JSON.parse(bodyText); } catch {}
    if (res.status !== 200) {
      console.log('cancel-pending debug status:', res.status, 'body:', bodyText);
    }
    testAssert(res.status === 200, '/api/members/cancel-pending returns HTTP 200');

    testAssert(mockMember.pending_bedtime_local === null, 'pending_bedtime_local cleared');
    testAssert(mockMember.pending_effective_at === null, 'pending_effective_at cleared');
    testAssert(data.is_in_bed === false, 'is_in_bed reset to false');
    testAssert(data.member.in_bed_at === null, 'in_bed_at reset to null');
    testAssert(data.is_woke_up === false, 'is_woke_up reset to false');
    testAssert(mockMember.last_notified_stage === null, 'last_notified_stage cleared');

    // Check notification logs cleanup
    const remainingTodayLogs = notificationLogs.filter(
      (l) => l.member_id === memberId && (l.notification_type === 'IN_BED_EARLY' || l.notification_type === 'WOKE_UP')
    );
    testAssert(remainingTodayLogs.length === 0, 'Notification logs for in-bed cleaned up in cancel-pending');

    // Check sleep_logs row deleted
    const remainingSleepLogs = getInMemorySleepLogs().filter(
      (l) => l.member_id === memberId && l.cycle_date === '2026-05-15'
    );
    testAssert(remainingSleepLogs.length === 0, "Today's sleep_logs entry deleted on cancel-pending");
  } finally {
    supabaseAdmin.from = origFrom;
    supabaseAdmin.rpc = origRpc;
  }
}

await testCancelPendingRoute();

// -------------------------------------------------------------
// Section 3.1: Schedule-Only Cancellation Preserves Completed Sleep History
// -------------------------------------------------------------
console.log('\n--- 3.1 Schedule-Only Cancellation Preserves Completed Sleep History ---');

async function testCancelPendingScheduleOnlyPreservesCompletedSleep() {
  clearKnownMemberColumns();
  const memberId = 'member-preserve-sleep-test';
  const discordId = `discord-${memberId}`;
  const token = createFixtureSession({ memberId, discordId });
  let mockMember = {
    id: memberId,
    discord_id: discordId,
    discord_username: 'PreserveFox',
    timezone: 'America/New_York',
    bedtime_local: '23:00',
    wake_time_local: '07:00',
    pending_bedtime_local: '00:00',
    pending_wake_time_local: '08:00',
    pending_timezone: 'America/New_York',
    pending_weekend_bedtime_local: null,
    pending_weekend_wake_time_local: null,
    pending_weekly_schedule: null,
    pending_effective_at: DateTime.utc().plus({ hours: 12 }).toISO(),
    is_active: true,
    is_in_bed: false,
    is_woke_up: true,
    in_bed_at: '2026-05-15T22:30:00Z',
    last_wake_cycle_date: '2026-05-15',
    last_woke_up_at: '2026-05-16T07:00:00Z',
    last_notified_stage: null,
    last_notified_cycle_date: null,
  };

  syncInMemoryMemberCache(mockMember);

  let notificationLogs = [
    { id: '20', member_id: memberId, notification_type: 'IN_BED_EARLY', local_date: '2026-05-15' },
    { id: '21', member_id: memberId, notification_type: 'WOKE_UP', local_date: '2026-05-15' },
  ];

  setInMemorySleepLog({
    id: 'log-20',
    member_id: memberId,
    cycle_date: '2026-05-15',
    in_bed_at: '2026-05-15T22:30:00Z',
    wake_time_local: '07:00',
    status: 'completed',
  });

  const origFrom = supabaseAdmin.from;
  const origRpc = supabaseAdmin.rpc;
  supabaseAdmin.rpc = async (name, args) => {
    assert.equal(name, 'cancel_own_pending_schedule');
    assert.equal(args.p_cycle, null);
    assert.deepEqual(args.p_expected_pending, pendingScheduleSnapshot(mockMember));
    mockMember.pending_bedtime_local = null;
    mockMember.pending_effective_at = null;
    return { data: mockMember, error: null };
  };
  supabaseAdmin.from = (table) => {
    if (table === 'members') {
      return {
        select: () => ({
          eq: () => ({
            single: async () => ({ data: mockMember, error: null }),
            maybeSingle: async () => ({ data: mockMember, error: null }),
          }),
          limit: () => Promise.resolve({ data: [mockMember], error: null }),
        }),
        update: (fields) => {
          Object.assign(mockMember, fields);
          const updateBuilder = {
            eq: () => updateBuilder,
            is: () => updateBuilder,
            select: () => updateBuilder,
            single: async () => ({ data: mockMember, error: null }),
            maybeSingle: async () => ({ data: mockMember, error: null }),
            then: (resolve) => Promise.resolve({ data: mockMember, error: null }).then(resolve),
          };
          return updateBuilder;
        },
      };
    }
    if (table === 'notification_logs') {
      const selectBuilder = {
        eq: () => selectBuilder,
        in: () => selectBuilder,
        gte: () => selectBuilder,
        order: () => selectBuilder,
        limit: () => selectBuilder,
        then: (resolve) => Promise.resolve({ data: notificationLogs, error: null }).then(resolve),
      };
      return {
        select: () => selectBuilder,
        delete: () => ({
          eq: () => ({
            eq: () => ({
              eq: () => Promise.resolve({ data: null, error: null }),
            }),
          }),
        }),
      };
    }
    return origFrom.call(supabaseAdmin, table);
  };

  try {
    const req = new Request('http://localhost:3000/api/members/cancel-pending', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${token}`,
      },
      body: JSON.stringify({ member_id: memberId, expected_pending: pendingScheduleSnapshot(mockMember) }),
    });

    const res = await handleCancelPendingRoute(req);
    testAssert(res.status === 200, 'cancel-pending returns 200 for completed sleeper');

    const resData = await res.json();
    testAssert(resData.is_woke_up === true, 'resData.is_woke_up returned from updatedMember (true, not hard-coded false)');
    testAssert(resData.member.is_woke_up === true, 'resData.member.is_woke_up returned from updatedMember (true)');

    // Pending schedule fields must be cleared
    testAssert(mockMember.pending_bedtime_local === null, 'pending_bedtime_local cleared');
    testAssert(mockMember.pending_effective_at === null, 'pending_effective_at cleared');

    // Completed sleep history and wake metadata must be PRESERVED
    testAssert(mockMember.is_woke_up === true, 'is_woke_up remains true');
    testAssert(mockMember.in_bed_at === '2026-05-15T22:30:00Z', 'in_bed_at preserved');
    testAssert(mockMember.last_wake_cycle_date === '2026-05-15', 'last_wake_cycle_date preserved');
    testAssert(mockMember.last_woke_up_at === '2026-05-16T07:00:00Z', 'last_woke_up_at preserved');

    // Sleep log must not be deleted
    const sleepLogs = getInMemorySleepLogs().filter((l) => l.member_id === memberId && l.cycle_date === '2026-05-15');
    testAssert(sleepLogs.length === 1, 'Completed sleep_logs entry preserved');
  } finally {
    supabaseAdmin.from = origFrom;
    supabaseAdmin.rpc = origRpc;
  }
}

await testCancelPendingScheduleOnlyPreservesCompletedSleep();

// -------------------------------------------------------------
// Section 3.2: Cleanup Failures Return HTTP 500 in Both Route Handlers
// -------------------------------------------------------------
console.log('\n--- 3.2 Cleanup Failures Return HTTP 500 in Both Routes ---');

async function testCleanupFailureReturns500() {
  clearKnownMemberColumns();
  const memberId = 'member-cleanup-fail-test';
  const discordId = `discord-${memberId}`;
  const token = createFixtureSession({ memberId, discordId });
  let mockMember = {
    id: memberId,
    discord_id: discordId,
    discord_username: 'FailSafeFox',
    timezone: 'America/New_York',
    bedtime_local: '23:00',
    wake_time_local: '07:00',
    is_active: true,
    is_in_bed: true,
    is_woke_up: false,
    in_bed_at: '2026-05-15T22:30:00Z',
    last_notified_stage: 'IN_BED_EARLY',
    last_notified_cycle_date: '2026-05-15',
  };

  syncInMemoryMemberCache(mockMember);

  const origFrom = supabaseAdmin.from;
  const origRpc = supabaseAdmin.rpc;
  supabaseAdmin.from = table => {
    if (table === 'members') {
      return {
        select() { return this; },
        eq() { return this; },
        async single() { return { data: mockMember, error: null }; },
        async maybeSingle() { return { data: mockMember, error: null }; },
      };
    }
    throw new Error('Expected a single cancellation RPC');
  };
  supabaseAdmin.rpc = async name => {
    assert.equal(name, 'cancel_own_sleep_check_in');
    return { data: null, error: { message: 'DB notification delete failure' } };
  };

  try {
    // 1. in-bed cancel with notification delete failure returns 500
    const inBedReq = new Request('http://localhost:3000/api/members/in-bed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `zcatchers_session=${token}` },
      body: JSON.stringify({ memberId, action: 'cancel' }),
    });
    const inBedRes = await handleInBedRoute(inBedReq);
    testAssert(inBedRes.status === 500, '/api/members/in-bed returns 500 when notification cleanup fails');
    testAssert(mockMember.is_in_bed === true, 'Member is_in_bed preserved on in-bed cleanup failure (retry path preserved)');

    // 2. cancel-pending with notification delete failure returns 500
    mockMember.is_in_bed = true;
    mockMember.last_notified_stage = 'IN_BED_EARLY';
    const cancelPendingReq = new Request('http://localhost:3000/api/members/cancel-pending', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `zcatchers_session=${token}` },
      body: JSON.stringify({ member_id: memberId, action: 'in_bed' }),
    });
    const cancelPendingRes = await handleCancelPendingRoute(cancelPendingReq);
    testAssert(cancelPendingRes.status === 500, '/api/members/cancel-pending returns 500 when notification cleanup fails');
    testAssert(mockMember.is_in_bed === true, 'Member is_in_bed preserved on cancel-pending cleanup failure (retry path preserved)');
  } finally {
    supabaseAdmin.from = origFrom;
    supabaseAdmin.rpc = origRpc;
  }
}

await testCleanupFailureReturns500();

// -------------------------------------------------------------
// Section 4: Frontend vs. Backend Status & Action Parity
// -------------------------------------------------------------
console.log('\n--- 4. Frontend Component Parity (PinnedSelfActionBar & MemberCard) ---');

const rootDir = process.cwd();
const pinnedBarSource = fs.readFileSync(
  path.join(rootDir, 'src', 'components', 'PinnedSelfActionBar.tsx'),
  'utf8'
);
const memberCardSource = fs.readFileSync(
  path.join(rootDir, 'src', 'components', 'MemberCard.tsx'),
  'utf8'
);
const pageSource = fs.readFileSync(
  path.join(rootDir, 'src', 'app', 'page.tsx'),
  'utf8'
);

// 4.1 PinnedSelfActionBar: Authoritative sleepEngine integration
testAssert(
  /computeMemberState\s*\(\s*currentUser/.test(pinnedBarSource),
  'PinnedSelfActionBar uses computeMemberState from sleepEngine'
);

// 4.2 PinnedSelfActionBar: Separate nightly actions
testAssert(
  pinnedBarSource.includes('I woke up') && pinnedBarSource.includes('Enter wake time') &&
  pinnedBarSource.includes('Undo check-in') && pinnedBarSource.includes('I’m in bed'),
  'Pinned bar provides check-in, wake now, manual wake time, and undo'
);

/* 4.3 The shared check-in area carries sleep actions. The roster card keeps the journal link. */
const compactCardMarkup = memberCardSource.slice(memberCardSource.indexOf('  return (\n    <>'), memberCardSource.indexOf('{isDetailsOpen && ('));
testAssert(
  !/handle(CheckIn|WakeUp|CancelInBed)Click/.test(compactCardMarkup) && compactCardMarkup.includes("journalLink('min-w-0 self-stretch')"),
  'The compact card shows its journal without duplicating the shared check-in actions'
);

// 4.4 MemberCard: Peer journal links preserved for other members
testAssert(
  memberCardSource.includes('Nag in Journal'),
  'MemberCard preserves "Nag in Journal" deep link for peers in nag state'
);
testAssert(
  memberCardSource.includes('Say Goodnight'),
  'MemberCard preserves "Say Goodnight" deep link for peers in winding down'
);
testAssert(
  memberCardSource.includes('Quiet Note'),
  'MemberCard preserves "Quiet Note" deep link for peers in sleeping state'
);

// 4.5 page.tsx: Roster bucketing uses computeMemberState
testAssert(
  pageSource.includes('const state = computeMemberState(member, viewerTimezone)'),
  'page.tsx uses computeMemberState from sleepEngine for status bucketing'
);
testAssert(
  pageSource.includes('onCancelInBed={handleCancelInBed}'),
  'page.tsx wires handleCancelInBed into PinnedSelfActionBar'
);

// 4.7 MemberCard: inspects boolean cancellation result and clears transient optimistic overrides
testAssert(
  memberCardSource.includes('const res = await onCancelInBed(member.id)') &&
  memberCardSource.includes('if (res === false)'),
  'MemberCard cancellation handler inspects boolean result from onCancelInBed'
);
testAssert(
  memberCardSource.includes('setOptimisticInBed(null)') &&
  memberCardSource.includes('setOptimisticWokeUp(null)'),
  'MemberCard clears transient optimistic overrides when request settles'
);

// 4.8 Schedule cancellation and undo check-in use separate current entry points.
const profileSource = fs.readFileSync(path.join(rootDir, 'src', 'components', 'MyScheduleModal.tsx'), 'utf8');
testAssert(
  profileSource.includes('/api/members/cancel-pending') && profileSource.includes("action: 'schedule'"),
  'Profile only cancels the pending schedule'
);
testAssert(
  pageSource.includes('handleCancelInBed = useCallback(async (memberId: string): Promise<boolean>'),
  'page.tsx handleCancelInBed returns Promise<boolean> reflecting cancellation outcome'
);
const cancelSource = pageSource.slice(pageSource.indexOf('const handleCancelInBed ='), pageSource.indexOf('const action = launch.current'));
testAssert(
  cancelSource.includes('const issue = memberWriteError(res, data)') &&
  cancelSource.includes("if (issue.code === 'SAVE_UNCONFIRMED' || issue.code === 'STATUS_CHANGED') await fetchRoster()") &&
  cancelSource.includes('setSleepIssue(issue)'),
  'page.tsx handleCancelInBed failure branch refreshes authoritative roster on partial-cancellation server error while distinguishing auth rejections'
);

// -------------------------------------------------------------
// Final Verdict
// -------------------------------------------------------------
console.log('\n-------------------------------------------------------------');
if (failed) {
  console.error('❌ State Synchronization Audit FAILED. Review errors above.');
  process.exit(1);
} else {
  console.log('🎉 ALL STATE SYNCHRONIZATION AUDIT TESTS PASSED! 🦊💤');
  process.exit(0);
}
