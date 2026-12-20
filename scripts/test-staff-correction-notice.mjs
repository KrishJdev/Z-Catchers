import assert from 'node:assert/strict';
import { DateTime } from 'luxon';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://correction-notice.example.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'fixture';
const { supabaseAdmin } = await import('../src/lib/db.ts');
const { Settings } = await import('../src/lib/sleepEngine.ts');
const { webpush } = await import('../src/lib/pushServer.ts');
const { sendStrikeCorrectionNotice } = await import('../src/lib/staffCorrectionNotice.ts');

const memberId = '10000000-1000-4000-8000-000000000001';
const fixed = DateTime.fromISO('2026-11-15T01:00:00Z');
const cycle = '2026-11-14';
const target = {
  id: memberId, discord_id: '1001', timezone: 'UTC', bedtime_local: '23:00', wake_time_local: '07:00', is_active: true,
};
const personalDevice = {
  id: 'device-personal', member_id: memberId, endpoint: 'https://push.example.test/private',
  notify_personal: true, p256dh_key: 'public-key', auth_key: 'auth-key', rotation_digest: 'd'.repeat(64),
};
const deliveries = [];
const receipts = new Set();
let activity = [];
let databaseFailure = false;
const originalFrom = supabaseAdmin.from;
const originalSend = webpush.sendNotification;
const originalNow = Settings.now;
Settings.now = () => fixed.toMillis();

supabaseAdmin.from = table => {
  const filters = [];
  let hasCursor = false;
  const read = async () => {
    if (table === 'members') {
      assert.deepEqual(filters, [['id', memberId]]);
      return { data: target, error: null };
    }
    if (table === 'sleep_logs') return { data: hasCursor ? [] : activity, error: databaseFailure ? { code: '57014' } : null };
    if (table === 'notification_logs') return { data: [], error: null };
    assert.equal(table, 'push_subscriptions');
    assert.deepEqual(filters, [['member_id', memberId], ['notify_personal', true]]);
    return { data: [personalDevice], error: null };
  };
  return {
    select() { return this; },
    eq(key, value) { filters.push([key, value]); return this; },
    gte() { return this; },
    gt() { hasCursor = true; return this; },
    not() { return this; },
    order() { return this; },
    limit() { return this; },
    maybeSingle: read,
    then: (resolve, reject) => read().then(resolve, reject),
    async insert(row) {
      assert.equal(table, 'notification_logs');
      assert.equal(row.member_id, memberId);
      assert.equal(row.local_date, cycle);
      if (receipts.has(row.notification_type)) return { error: { code: '23505' } };
      receipts.add(row.notification_type);
      return { error: null };
    },
  };
};
webpush.sendNotification = async (device, payload, options) => {
  deliveries.push({ device, payload: JSON.parse(payload), options });
  return { statusCode: 201 };
};

try {
  await Promise.all([sendStrikeCorrectionNotice(memberId, 'first', cycle), sendStrikeCorrectionNotice(memberId, 'first', cycle)]);
  assert.equal(deliveries.length, 1);
  assert.equal(deliveries[0].device.endpoint, personalDevice.endpoint);
  assert.equal(deliveries[0].payload.body, 'Your strike history was updated. Sign in to review it.');
  assert.equal(deliveries[0].options.TTL, 300);

  activity = [{ id: 'sleep', member_id: memberId, cycle_date: cycle, in_bed_at: fixed.minus({ hours: 2 }).toISO() }];
  await sendStrikeCorrectionNotice(memberId, 'open-checkin', cycle);
  assert.equal(deliveries.length, 1);
  activity[0].woke_up_at = fixed.minus({ minutes: 3 }).toISO();
  await sendStrikeCorrectionNotice(memberId, 'rested', cycle);
  assert.equal(deliveries.length, 1);

  activity = [];
  await sendStrikeCorrectionNotice(memberId, 'open-checkin', cycle);
  target.is_active = false;
  await sendStrikeCorrectionNotice(memberId, 'inactive', cycle);
  assert.equal(deliveries.length, 1);

  target.is_active = true;
  databaseFailure = true;
  await assert.rejects(sendStrikeCorrectionNotice(memberId, 'failed-evidence', cycle), { code: '57014' });
  assert.equal(deliveries.length, 1);
} finally {
  Settings.now = originalNow;
  supabaseAdmin.from = originalFrom;
  webpush.sendNotification = originalSend;
}
console.log('Private strike correction notices honor preferences, Sleep Shield, receipt deduplication, and failed evidence.');
