import assert from 'assert';
import { DateTime } from 'luxon';

// Ensure Supabase configuration is present prior to importing db.ts
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-test-db.supabase.co';
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key-test-durability';
}

const { createFixtureSession } = await import('./fixtures/member-session.mjs');
const {
  upsertSleepLog,
  getMemberSleepLogs,
  clearInMemorySleepLogs,
  setInMemoryMember,
  clearInMemoryMembers,
  isTestMemberFixture,
  isSupabaseConfigured,
  supabaseAdmin,
} = await import('../src/lib/db.ts');

const {
  hashPin,
} = await import('../src/lib/auth.ts');

const {
  resolveActiveSleepCycle,
  computeMemberState,
  getSleepCycleDate,
  Settings,
} = await import('../src/lib/sleepEngine.ts');

const { POST: handleWakeUpPost } = await import('../src/app/api/members/wake-up/route.ts');

console.log('🧪 Starting Wake-Up Durability & Time Engine Verification...\n');

let failed = false;
function testAssert(condition, message) {
  if (condition) {
    console.log(`✅ PASSED: ${message}`);
  } else {
    console.error(`❌ FAILED: ${message}`);
    failed = true;
  }
}

// Freeze the route's Luxon instance at 10:50:44 AM IST on 2026-11-13.
// so all route tests, date guards, and cycle resolutions remain 100% deterministic on every run.
const originalNow = Settings.now;
const FIXED_CLOCK_ISO = '2026-11-13T10:50:44.000+05:30';
const fixedReferenceDt = DateTime.fromISO(FIXED_CLOCK_ISO);
const fixedNowMillis = fixedReferenceDt.toMillis();
Settings.now = () => fixedNowMillis;

async function run() {
  try {
    clearInMemorySleepLogs();
    clearInMemoryMembers();

    // Test Member 1: Krish in Asia/Kolkata (GMT+05:30) with 02:00 AM bedtime, 08:30 AM wake time
    const testMemberId = 'mem_krish_wake_test_fixture';
    const testTz = 'Asia/Kolkata';
    const testPinHash = hashPin('1234');

    const mockKrishMember = {
      id: testMemberId,
      discord_id: 'disc_krish_12345',
      discord_username: 'Krishhh',
      discord_handle: 'krish#0001',
      avatar_url: null,
      journal_url: 'https://discord.com/channels/123456789/987654321',
      bedtime_local: '02:00',
      wake_time_local: '08:30',
      timezone: testTz,
      role: 'member',
      passcode_hash: testPinHash,
      is_active: true,
      is_in_bed: true,
      is_woke_up: false,
      created_at: new Date(fixedNowMillis).toISOString(),
      updated_at: new Date(fixedNowMillis).toISOString(),
    };

    setInMemoryMember(mockKrishMember);

    // --------------------------------------------------------------------------
    // 1. Storage Fallback & Schema Cache Resilience
    // --------------------------------------------------------------------------
    console.log('--- 1. Storage Fallback & Schema Cache Resilience ---');

    // 1A. Standard fixture member upsert
    const cycleDate = '2026-11-12';
    const { data: logEntry, error: logErr, isDurable: isFixtureDurable } = await upsertSleepLog({
      member_id: testMemberId,
      cycle_date: cycleDate,
      timezone: testTz,
      target_bedtime: '02:00',
      target_wake_time: '08:30',
      in_bed_local_time: '02:15',
      woke_up_local_time: '08:30',
      wake_source: 'button',
      duration_minutes: 375,
      status: 'on_time',
    });

    testAssert(!logErr && logEntry !== null, 'upsertSleepLog succeeds and returns non-null data for fixture');
    testAssert(logEntry?.cycle_date === cycleDate, 'upsertSleepLog saves cycle_date correctly');
    testAssert(logEntry?.duration_minutes === 375, 'upsertSleepLog duration_minutes is preserved');

    const { data: retrievedLogs } = await getMemberSleepLogs(testMemberId, cycleDate, cycleDate);
    testAssert(retrievedLogs && retrievedLogs.length === 1, 'getMemberSleepLogs retrieves the saved log');
    testAssert(retrievedLogs?.[0].woke_up_local_time === '08:30', 'getMemberSleepLogs returns accurate woke_up_local_time');

    // 1B. Non-fixture member ID test with stubbed pre-read PGRST205 error
    console.log('\n--- 1B. Non-Fixture PGRST205 Schema Cache Graceful Degradation ---');
    const stubNonFixtureId = 'usr_prod_krish_non_fixture';
    testAssert(isTestMemberFixture(stubNonFixtureId) === false, 'stubNonFixtureId is not classified as a test fixture');
    testAssert(isSupabaseConfigured === true, 'isSupabaseConfigured is true prior to test');

    const originalFrom = supabaseAdmin.from;
    let stubUpsertAttempted = false;

    // Stub supabaseAdmin.from to intercept sleep_logs queries without live network access
    supabaseAdmin.from = (table) => {
      if (table === 'sleep_logs') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: null,
                  error: {
                    code: 'PGRST205',
                    message: "Could not find the table 'public.sleep_logs' in the schema cache",
                  },
                }),
              }),
            }),
          }),
          upsert: () => {
            stubUpsertAttempted = true;
            return {
              select: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            };
          },
        };
      }
      return originalFrom.call(supabaseAdmin, table);
    };

    try {
      const { data: nonFixtureData, error: nonFixtureErr, isDurable: nonFixtureDurable } = await upsertSleepLog({
        member_id: stubNonFixtureId,
        cycle_date: '2026-11-12',
        timezone: testTz,
        target_bedtime: '02:00',
        target_wake_time: '08:30',
        woke_up_local_time: '08:30',
        duration_minutes: 390,
      });

      testAssert(nonFixtureErr === null, 'PGRST205 pre-read returns null error');
      testAssert(nonFixtureData !== null, 'PGRST205 pre-read returns non-null fallback data');
      testAssert(nonFixtureDurable === false, 'isDurable is strictly false under schema cache failure');
      testAssert(stubUpsertAttempted === false, 'No durable upsert is attempted when pre-read schema check fails');
      testAssert(nonFixtureData?.duration_minutes === 390, 'Fallback record preserves duration_minutes in memory');
    } finally {
      supabaseAdmin.from = originalFrom;
    }

    // --------------------------------------------------------------------------
    // 2. Active Sleep Cycle Preservation During Daytime (resolveActiveSleepCycle)
    // --------------------------------------------------------------------------
    console.log('\n--- 2. Active Sleep Cycle Daytime Resolution ---');

    // Time: 10:50 AM next day (morning after 02:00 AM bedtime)
    const morning1050AmKolkata = DateTime.fromISO('2026-11-13T10:50:44', { zone: 'Asia/Kolkata' });
    const activeMorningCycle = resolveActiveSleepCycle(mockKrishMember, morning1050AmKolkata, true);
    testAssert(
      activeMorningCycle.cycleEveningDate === '2026-11-12',
      'Morning at 10:50 AM anchors to yesterday evening cycle (2026-11-12)'
    );

    // Time: 2:00 PM next day (afternoon, user still in bed before waking up)
    const afternoon2PmKolkata = DateTime.fromISO('2026-11-13T14:00:00', { zone: 'Asia/Kolkata' });
    const activeAfternoonCycle = resolveActiveSleepCycle(mockKrishMember, afternoon2PmKolkata, true);
    testAssert(
      activeAfternoonCycle.cycleEveningDate === '2026-11-12',
      'Afternoon at 2:00 PM while in-bed remains anchored to current sleep cycle (2026-11-12) until wind-down'
    );

    // Time: 11:30 PM next night (after today wind-down window begins for next night)
    const lateNightKolkata = DateTime.fromISO('2026-11-13T23:30:00', { zone: 'Asia/Kolkata' });
    const nextNightCycle = resolveActiveSleepCycle(mockKrishMember, lateNightKolkata, false);
    testAssert(
      nextNightCycle.cycleEveningDate === '2026-11-13',
      'Transitions to today cycle (2026-11-13) once tonight wind-down begins'
    );

    // 2B. Sleeping user 90 minutes past wake time (10:00 AM for 08:30 AM wake time)
    const morning1000AmKolkata = DateTime.fromISO('2026-11-13T10:00:00', { zone: 'Asia/Kolkata' });
    const cycleSleeping90m = resolveActiveSleepCycle(mockKrishMember, morning1000AmKolkata, true);
    testAssert(
      cycleSleeping90m.cycleEveningDate === '2026-11-12',
      '(a) Sleeping member 90 minutes past wake time (10:00 AM) remains anchored to yesterday cycle'
    );
    const stateSleeping90m = computeMemberState(
      { ...mockKrishMember, is_in_bed: true, is_woke_up: false },
      'Asia/Kolkata',
      morning1000AmKolkata.toUTC()
    );
    testAssert(stateSleeping90m.bucket === 'SLEEPING', '(a) Sleeping user 90m past wake time has bucket: SLEEPING');
    testAssert(stateSleeping90m.status === 'SLEEPING', '(a) Sleeping user 90m past wake time has status: SLEEPING');
    testAssert(stateSleeping90m.needsWakeUpLog === true, '(a) Sleeping user 90m past wake time has needsWakeUpLog: true');
    testAssert(stateSleeping90m.isPastWakeTime === true, '(a) Sleeping user 90m past wake time has isPastWakeTime: true');
    testAssert(stateSleeping90m.isSleepShieldActive === false, '(a) Sleeping user 90m past wake time has isSleepShieldActive: false');

    // 2C. Overdue user 1 minute past wake time (08:31 AM for 08:30 AM wake time)
    const morning0831AmKolkata = DateTime.fromISO('2026-11-13T08:31:00', { zone: 'Asia/Kolkata' });
    const cycleOverdue1m = resolveActiveSleepCycle(
      { ...mockKrishMember, is_in_bed: false, is_woke_up: false },
      morning0831AmKolkata,
      false
    );
    testAssert(
      cycleOverdue1m.cycleEveningDate === '2026-11-13',
      '(b) Overdue member 1 minute past wake time (08:31 AM) anchors to today cycle'
    );
    const stateOverdue1m = computeMemberState(
      { ...mockKrishMember, is_in_bed: false, is_woke_up: false },
      'Asia/Kolkata',
      morning0831AmKolkata.toUTC()
    );
    testAssert(stateOverdue1m.bucket === 'AWAKE', '(b) Overdue user 1m past wake time automatically becomes AWAKE');
    testAssert(stateOverdue1m.status === 'AWAKE', '(b) Overdue user 1m past wake time has status: AWAKE');
    testAssert(stateOverdue1m.isOverdue === false, '(b) Overdue user 1m past wake time has isOverdue: false');
    testAssert(stateOverdue1m.needsWakeUpLog === false, '(b) Overdue user 1m past wake time has needsWakeUpLog: false');

    // Overdue user 1 minute BEFORE wake time (08:29 AM for 08:30 AM wake time)
    const morning0829AmKolkata = DateTime.fromISO('2026-11-13T08:29:00', { zone: 'Asia/Kolkata' });
    const stateOverdueBeforeWake = computeMemberState(
      { ...mockKrishMember, is_in_bed: false, is_woke_up: false },
      'Asia/Kolkata',
      morning0829AmKolkata.toUTC()
    );
    testAssert(stateOverdueBeforeWake.bucket === 'BEDTIME_NOW', 'Overdue user 1m before wake time is in BEDTIME_NOW');
    testAssert(stateOverdueBeforeWake.isOverdue === true, 'Overdue user 1m before wake time has isOverdue: true');

    // --------------------------------------------------------------------------
    // 3. Instant Wake-Up API Route (POST /api/members/wake-up: button)
    // --------------------------------------------------------------------------
    console.log('\n--- 3. Instant Wake-Up API Route ---');

    const validToken = createFixtureSession({
      memberId: testMemberId,
      discordId: mockKrishMember.discord_id,
      isModerator: false,
    });

    const instantWakeReq = new Request('http://localhost:3000/api/members/wake-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${validToken}`,
      },
      body: JSON.stringify({ memberId: testMemberId, mode: 'button' }),
    });

    const instantWakeRes = await handleWakeUpPost(instantWakeReq);
    const instantWakeJson = await instantWakeRes.json();

    testAssert(instantWakeRes.status === 200, 'POST /api/members/wake-up returns HTTP 200 without throwing 500 error');
    testAssert(instantWakeJson.success === true, 'Response contains success: true');
    testAssert(instantWakeJson.member?.is_in_bed === false, 'Response member has is_in_bed: false');
    testAssert(instantWakeJson.member?.is_woke_up === true, 'Response member has is_woke_up: true');
    testAssert(instantWakeJson.sleep_log?.wake_source === 'button', 'sleep_log.wake_source is "button"');
    testAssert(typeof instantWakeJson.sleep_log?.woke_up_local_time === 'string', 'sleep_log has woke_up_local_time');

    // 3B. Button mode with mismatched historical cycleDate must be rejected with 400
    const historicalButtonReq = new Request('http://localhost:3000/api/members/wake-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${validToken}`,
      },
      body: JSON.stringify({ memberId: testMemberId, mode: 'button', cycleDate: '2026-11-10' }),
    });
    const historicalButtonRes = await handleWakeUpPost(historicalButtonReq);
    testAssert(historicalButtonRes.status === 400, 'Button mode with mismatched historical cycleDate returns HTTP 400');

    // Verify computeMemberState after wake-up is AWAKE
    const stateAfterWake = computeMemberState(
      { ...mockKrishMember, is_in_bed: false, is_woke_up: true, last_wake_cycle_date: activeMorningCycle.cycleEveningDate },
      'Asia/Kolkata',
      morning1050AmKolkata.toUTC()
    );
    testAssert(stateAfterWake.bucket === 'AWAKE', 'computeMemberState resolves to AWAKE after waking up');
    testAssert(stateAfterWake.isSleepShieldActive === false, 'Sleep Shield is inactive after waking up');
    testAssert(stateAfterWake.needsWakeUpLog === false, 'needsWakeUpLog is false after waking up');

    // --------------------------------------------------------------------------
    // 4. Manual Wake-Up Time Entry Route (POST /api/members/wake-up: manual)
    // --------------------------------------------------------------------------
    console.log('\n--- 4. Manual Wake-Up Time Entry ---');

    // 4A. Valid manual entry: user woke up at 08:30 AM for cycle 2026-11-12
    const validManualReq = new Request('http://localhost:3000/api/members/wake-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${validToken}`,
      },
      body: JSON.stringify({
        memberId: testMemberId,
        mode: 'manual',
        wokeUpTime: '08:30',
        cycleDate: '2026-11-12',
      }),
    });

    const validManualRes = await handleWakeUpPost(validManualReq);
    const validManualJson = await validManualRes.json();

    assert.equal(validManualRes.status, 200, JSON.stringify(validManualJson));
    testAssert(validManualJson.sleep_log?.wake_source === 'manual', 'Recorded wake_source is "manual"');
    testAssert(validManualJson.sleep_log?.woke_up_local_time === '08:30', 'woke_up_local_time matches 08:30');
    testAssert(typeof validManualJson.duration_minutes === 'number', 'duration_minutes is computed as a number');
    testAssert(typeof validManualJson.formatted_duration === 'string', 'formatted_duration is generated');

    // 4B. Future wake-up time rejected (e.g. entering tomorrow or time past current clock)
    const futureManualReq = new Request('http://localhost:3000/api/members/wake-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${validToken}`,
      },
      body: JSON.stringify({
        memberId: testMemberId,
        mode: 'manual',
        wokeUpTime: '23:59',
        cycleDate: '2099-01-01',
      }),
    });

    const futureManualRes = await handleWakeUpPost(futureManualReq);
    testAssert(futureManualRes.status === 400, 'Future wake-up time is rejected with HTTP 400');

    // 4C. Historical cycle older than 7 days rejected
    const staleManualReq = new Request('http://localhost:3000/api/members/wake-up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `zcatchers_session=${validToken}`,
      },
      body: JSON.stringify({
        memberId: testMemberId,
        mode: 'manual',
        wokeUpTime: '08:30',
        cycleDate: '2026-11-01',
      }),
    });
    const staleManualRes = await handleWakeUpPost(staleManualReq);
    testAssert(staleManualRes.status === 400, 'Manual wake-up for cycle older than 7 days is rejected with HTTP 400');

    // The wake date is an Athens calendar day, even on a device in another zone.
    Settings.now = () => Date.parse('2027-01-01T07:39:00Z');
    clearInMemorySleepLogs();
    const athens = { ...mockKrishMember, timezone: 'Europe/Athens', is_in_bed: false };
    setInMemoryMember(athens);
    async function dated(extra = {}, expected = 200) {
      const response = await handleWakeUpPost(new Request('http://localhost:3000/api/members/wake-up', {
        method: 'POST', headers: { Cookie: 'zcatchers_session=' + validToken },
        body: JSON.stringify({ memberId: testMemberId, mode: 'review', wakeDate: '2027-01-01',
          wokeUpTime: '09:15', ...extra }),
      }));
      const json = await response.json();
      assert.equal(response.status, expected, JSON.stringify(json));
      return json;
    }
    const [night] = (await dated()).options;
    assert.equal(night.cycle, '2026-12-31');
    assert.equal((await getMemberSleepLogs(testMemberId)).data.length, 0);
    assert.match((await dated({ wokeUpTime: '10:15' }, 400)).error, /9:39 AM/);
    await dated({ wakeDate: '2026-12-25' }, 400);
    await dated({ wakeDate: '2026-12-32' }, 400);
    const save = { mode: 'manual', cycleDate: night.cycle, wakeVersion: night.version };
    await dated({ ...save, wokeUpTime: '09:16' }, 409);
    const logged = await dated(save);
    assert.equal(logged.sleep_log.cycle_date, night.cycle);
    assert.equal(Date.parse(logged.sleep_log.woke_up_at), Date.parse('2027-01-01T07:15:00Z'));
    assert.equal(logged.duration_minutes, null);
    await dated(save, 409);
    assert.equal((await dated({ editCycle: night.cycle })).options[0].previous, '09:15');
    // Timestamp-only evidence, as supplied by a check-in receipt.
    clearInMemorySleepLogs();
    await upsertSleepLog({ ...logged.sleep_log, woke_up_at: null, woke_up_local_time: null,
      in_bed_at: '2027-01-01T00:15:00Z', in_bed_local_time: null });
    const receiptNight = (await dated()).options[0];
    const receiptSave = await dated({ ...save, wakeVersion: receiptNight.version });
    assert.equal(receiptSave.sleep_log.in_bed_local_time, '02:15');
    assert.equal(receiptSave.duration_minutes, 420);
    clearInMemorySleepLogs();
    setInMemoryMember({ ...athens, bedtime_local: '23:00' });
    assert.equal((await dated()).options[0].cycle, night.cycle);
    await upsertSleepLog({ ...logged.sleep_log, woke_up_at: null, woke_up_local_time: null,
      in_bed_at: '2027-01-01T01:15:00Z', in_bed_local_time: '03:15' });
    assert.match((await dated({ wokeUpTime: '03:00' }, 400)).error, /3:15 AM/);
    const checked = (await dated()).options[0];
    assert.equal((await dated({ ...save, wakeVersion: checked.version })).duration_minutes, 360);
    // A short evening session and the previous night can both fit.
    clearInMemorySleepLogs();
    Settings.now = () => Date.parse('2027-01-01T21:45:00Z');
    const ambiguous = await dated({ wokeUpTime: '23:20' });
    assert.equal(ambiguous.options.length, 1); // yesterday's 23:00 is over a day old
    await upsertSleepLog({ ...logged.sleep_log, woke_up_at: null, woke_up_local_time: null,
      in_bed_at: '2026-12-31T22:30:00Z', in_bed_local_time: '00:30' });
    const matching = await dated({ wokeUpTime: '23:20' });
    assert.deepEqual(matching.options.map(option => option.cycle), ['2026-12-31', '2027-01-01']);
    await dated({ mode: 'manual', wokeUpTime: '23:20' }, 409);
    Settings.now = () => Date.parse('2027-03-28T09:00:00Z');
    await dated({ wakeDate: '2027-03-28', wokeUpTime: '03:30' }, 400);
    Settings.now = () => Date.parse('2027-10-31T09:00:00Z');
    await dated({ wakeDate: '2027-10-31', wokeUpTime: '03:30' }, 400);
    console.log('Verified local wake dates, review conflicts, missing bedtime and year rollover.');
  } finally {
    // Always restore the Luxon clock
    Settings.now = originalNow;
  }

  // --------------------------------------------------------------------------
  // Summary
  // --------------------------------------------------------------------------
  console.log('\n============================================================');
  if (failed) {
    console.error('❌ Some tests failed.');
    process.exit(1);
  } else {
    console.log('🎉 All Wake-Up Durability & Time Engine tests PASSED cleanly! 🦊☀️');
  }
}

run().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
