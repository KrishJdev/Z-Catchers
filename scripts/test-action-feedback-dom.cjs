const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { window } = new JSDOM('<div id="root"></div>', { url: 'http://localhost:3000' });
global.window = window;
global.document = window.document;
global.FormData = window.FormData;
global.localStorage = window.localStorage;
global.IS_REACT_ACT_ENVIRONMENT = true;
global.React = require('react');
const { act, createElement: h } = React;
const { createRoot } = require('react-dom/client');
window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
window.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY = 'AAAA';
const { MetastrikeModal } = require('../src/components/MetastrikeModal.tsx');
const { MemberMetastrikeHistory } = require('../src/components/MemberMetastrikeHistory.tsx');
const { ModeratorMetastrikeQueue } = require('../src/components/ModeratorMetastrikeQueue.tsx');
const { PushModal } = require('../src/components/PushModal.tsx');
const { test, beforeEach, afterEach } = require('node:test');
// The runner starts a dedicated process for this suite. Reset browser capabilities
// between cases so a device fixture cannot change later component behavior.
Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true });
let root;
beforeEach(() => {
  root = createRoot(document.getElementById('root'));
  global.fetch = async () => {
    throw new Error('Unexpected network request');
  };
});
afterEach(async () => {
  await act(async () => root.unmount());
  window.localStorage.clear();
  delete navigator.serviceWorker;
  delete window.PushManager;
  delete window.Notification;
  delete global.Notification;
  delete global.requestAnimationFrame;
});
const render = async (component, props) =>
  act(async () => {
    root.render(h(component, props));
  });
const button = (label) => {
  const btn = [...document.querySelectorAll('button')].find((el) => el.textContent === label);
  assert.ok(btn, label + ' not found: ' + document.body.textContent);
  return btn;
};
const click = (label) =>
  act(async () => {
    const el = button(label);
    assert.ok(!el.disabled, label);
    el.click();
  });
const night = '2026-12-31',
  quota = { month: '2026-12', used: 0, reserved: 0, remaining: 3 };
const data = {
  quota,
  items: [],
  current_cycle: '2027-01-01',
  timezone: 'Europe/Athens',
  submissions_open: true,
  choices: [{ cycle_date: night, quota, unavailable_reason: null }],
};
const item = {
  id: 'request',
  cycle_date: night,
  reason: 'Travel',
  status: 'pending',
  timezone: 'Europe/Athens',
};
const staff = {
  ...item,
  member_id: 'me',
  member_active: true,
  member_name: 'Fixture',
  quota,
  strike_source_id: 'strike',
};
const user = {
  id: 'member',
  discord_username: 'Fox',
  journal_url: 'https://discord.com/channels/1/2',
  timezone: 'Asia/Kolkata',
  bedtime_local: '23:00',
  wake_time_local: '07:00',
  is_active: true,
  role: 'member',
};
const change = async (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new window.Event('input', { bubbles: true }));
  });

test('Reopening the same calendar day ignores a review for the previous wake draft', async (t) => {
  const { Settings } = require('luxon');
  const { SleepCalendarModal } = require('../src/components/SleepCalendarModal.tsx');
  const originalNow = Settings.now;
  t.after(() => { Settings.now = originalNow; });
  Settings.now = () => Date.parse('2027-01-02T12:00:00Z');
  let finishReview;
  let submitted;
  global.fetch = async (path, init) => {
    if (path.startsWith('/api/members/sleep-history')) {
      return Response.json({ month: '2027-01', member: user, logs: [] });
    }
    if (path === '/api/members/wake-up') {
      submitted = JSON.parse(init.body);
      return new Promise((resolve) => { finishReview = resolve; });
    }
    return Response.json({}, { status: 503 });
  };
  await render(SleepCalendarModal, {
    isOpen: true, memberId: user.id, member: user, currentUser: user, isMySleep: true, onClose() {},
  });
  await click('Log Wake-Up Time');
  const input = () => document.querySelector('#manual-wake-input');
  await change(input(), '09:15');
  await click('Review Night');
  assert.equal(submitted.mode, 'review');
  assert.equal(submitted.wokeUpTime, '09:15');
  const days = document.querySelectorAll('button[aria-controls="selected-sleep-night"]');
  await act(async () => days[1].click());
  await act(async () => days[0].click());
  await click('Log Wake-Up Time');
  await act(async () => {
    finishReview(Response.json({ options: [{ cycle: '2026-12-31', version: 'old' }] }));
  });
  assert.equal(input().value, '07:30');
  assert.equal(button('Review Night').disabled, false);
  assert.doesNotMatch(document.body.textContent, /Confirm the night|Save Wake Time/);
});

test('Lost submission checks the original month and avoids replay through a failed read', async () => {
  let writes = 0,
    success = 0,
    reads = 0;
  const request = { ...item };
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      writes++;
      request.id = JSON.parse(init.body).request_id;
      throw new Error('lost reply');
    }
    if (reads++ > 0) {
      assert.match(path, /month=2026-12/);
      if (reads === 2) return new Response('Bad gateway', { status: 502 });
      return Response.json({ ...data, items: [request] });
    }
    return Response.json(data);
  };
  await render(MetastrikeModal, {
    initialCycle: night,
    onClose() {},
    onSuccess() {
      success++;
    },
  });
  await change(document.querySelector('textarea'), 'Travel');
  await click('Send request');
  assert.equal(button('Send request').disabled, true);
  assert.equal(document.querySelector('textarea').value, 'Travel');
  await click('Check status');
  assert.equal(writes, 1);
  assert.doesNotMatch(document.body.textContent, /Bad gateway|lost reply/);
  await click('Retry');
  assert.equal(success, 1);
  assert.equal(writes, 1);
  assert.match(document.body.textContent, /sent for review/);
});

test('Withdrawal with an incomplete reply is verified without replay', async () => {
  let writes = 0;
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      writes++;
      return Response.json({ success: true });
    }
    return Response.json({
      ...data,
      items: [{ ...item, status: writes === 1 ? 'withdrawn' : 'pending' }],
    });
  };
  await render(MemberMetastrikeHistory, { month: '2026-12', member: { id: 'me' }, refreshVersion: 0 });
  await click('Withdraw request');
  assert.equal(button('Withdraw request').disabled, true);
  await click('Check status');
  assert.match(document.body.textContent, /Withdrawn/);
  assert.equal(writes, 1);
});

test('Expired member session hides private details and offers sign-in', async () => {
  global.fetch = async () => Response.json({ error: 'private database detail' }, { status: 401 });
  await render(MemberMetastrikeHistory, { month: '2026-12', member: { id: 'me' }, refreshVersion: 0 });
  assert.ok(document.querySelector('[role=alert]'));
  assert.doesNotMatch(document.body.textContent, /private database detail/);
  assert.equal(document.querySelector('a').getAttribute('href'), '/api/auth/discord');
});

test('A late history response cannot replace the new month or restore a stale action', async () => {
  let finishDecember;
  const december = new Promise((resolve) => {
    finishDecember = resolve;
  });
  const january = { ...data, quota: { ...quota, month: '2027-01' } };
  global.fetch = async (path) => (path.includes('month=2026-12') ? december : Response.json(january));
  const props = { member: { id: 'me' }, refreshVersion: 0 };
  await render(MemberMetastrikeHistory, { ...props, month: '2026-12' });
  assert.match(document.body.textContent, /Loading Metastrike/);
  await render(MemberMetastrikeHistory, { ...props, month: '2027-01' });
  assert.match(document.body.textContent, /No requests for this month/);
  await act(async () => {
    finishDecember(Response.json({ ...data, items: [item] }));
  });
  assert.match(document.body.textContent, /No requests for this month/);
  assert.doesNotMatch(document.body.textContent, /Travel|Withdraw request/);
});

test('Concurrent staff decision is refreshed without replaying approval', async () => {
  let reviewed = 0,
    writes = 0;
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      writes++;
      return Response.json({ error: 'private' }, { status: 409 });
    }
    if (path.includes('request_id=')) return Response.json({ item: { ...staff, status: 'declined' } });
    return Response.json({
      items: path.includes('pending') && !reviewed ? [staff] : [],
      next_offset: null,
      pending_count: reviewed ? 0 : 1,
    });
  };
  await render(ModeratorMetastrikeQueue, {
    memberHandles: new Map(),
    onReviewed() {
      reviewed++;
    },
  });
  await click('Approve');
  assert.equal(button('Approve').disabled, true);
  assert.doesNotMatch(document.body.textContent, /private/);
  await click('Refresh');
  assert.match(document.body.textContent, /Declined/);
  assert.equal(reviewed, 1);
  assert.equal(writes, 1);
});

test('A proxy 404 keeps the decline draft locked until the API confirms the record', async () => {
  let writes = 0;
  let checks = 0;
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      writes++;
      throw new Error('lost reply');
    }
    if (path.includes('request_id=')) {
      checks++;
      if (checks === 1) return new Response('<html>Proxy error</html>', { status: 404 });
      return Response.json({ item: staff });
    }
    return Response.json({
      items: path.includes('pending') ? [staff] : [],
      next_offset: null,
      pending_count: 1,
    });
  };
  await render(ModeratorMetastrikeQueue, { memberHandles: new Map(), onReviewed() {} });
  await click('Decline');
  await change(document.querySelector('textarea'), 'Please verify the date.');
  await click('Confirm decline');
  await click('Check status');
  assert.doesNotMatch(document.body.textContent, /Proxy error|no longer available/);
  assert.equal(button('Confirm decline').disabled, true);
  await click('Retry');
  assert.equal(button('Confirm decline').disabled, false);
  assert.equal(document.querySelector('textarea').value, 'Please verify the date.');
  assert.equal(writes, 1);
  assert.equal(checks, 2);
});

test('Staff authorization challenge links to Discord consent', async () => {
  global.fetch = async (path, init) =>
    init.method === 'POST'
      ? Response.json({}, { status: 428 })
      : Response.json({
          items: path.includes('pending') ? [staff] : [],
          next_offset: null,
          pending_count: 1,
        });
  await render(ModeratorMetastrikeQueue, { memberHandles: new Map(), onReviewed() {} });
  await click('Approve');
  assert.equal(document.querySelector('a').getAttribute('href'), '/api/auth/discord?prompt=consent');
});

test('Enabled devices can save preference changes', async () => {
  window.PushManager = {};
  window.Notification = global.Notification = { permission: 'granted' };
  const worker = new window.EventTarget();
  let preference;
  worker.ready = Promise.resolve({
    pushManager: { getSubscription: async () => ({}) },
    active: {
      postMessage(msg, ports) {
        if (msg.action === 'sync') preference = msg.notifyPersonal;
        ports[0].postMessage({
          success: true,
          memberId: 'me',
          notifyPersonal: preference ?? true,
          notifyCommunity: true,
        });
      },
    },
  });
  Object.defineProperty(navigator, 'serviceWorker', { value: worker, configurable: true });
  await render(PushModal, {
    isOpen: true,
    isPushEnabled: true,
    currentUser: { id: 'me' },
    onPushStateChanged() {},
    onClose() {},
  });
  const waitFor = async (ready) => {
    for (let i = 0; i < 100 && !ready(); i++)
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
    assert.ok(ready());
  };
  await waitFor(() => document.querySelector('input[type=checkbox]')?.checked);
  await act(async () => document.querySelector('input[type=checkbox]').click());
  await click('Save notification preferences');
  await waitFor(() => /preferences saved/.test(document.body.textContent));
  assert.equal(preference, false);
  assert.match(document.body.textContent, /preferences saved/);
});

test('Interrupted profile save keeps draft locked until a successful refresh', async () => {
  const { MyScheduleModal } = require('../src/components/MyScheduleModal.tsx');

  let saves = 0,
    refreshed = 0;
  global.fetch = async (path, init) => {
    assert.equal(path, '/api/members/update-schedule');
    saves++;
    throw new Error('lost reply');
  };
  await render(MyScheduleModal, {
    isOpen: true,
    initialView: 'profile',
    onClose() {},
    onLogout() {},
    viewerTimezone: 'UTC',
    currentUser: user,
    onRefreshRoster: async () => ++refreshed > 1,
  });
  await act(async () =>
    [...document.querySelectorAll('button')]
      .find((el) => el.textContent.includes('Edit profile'))
      .click(),
  );
  await change(document.querySelector('form input'), 'Edited Fox');
  await click('Save profile');
  assert.equal(button('Save profile').disabled, true);
  await click('Check status');
  assert.equal(button('Save profile').disabled, true);
  await click('Check status');
  assert.equal(button('Save profile').disabled, false);
  assert.equal(document.querySelector('form input').value, 'Edited Fox');
  assert.equal(saves, 1);
});

test('Strike removal status check clears an obsolete selection', async () => {
  const { ModeratorStrikeReview } = require('../src/components/ModeratorStrikeReview.tsx');
  let removed = 0,
    changes = 0;
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      removed++;
      return new Response('no body', { status: 502 });
    }
    return Response.json({
      month: '2026-12',
      latest_cycle_date: night,
      current_month: '2026-12',
      strikes_used: removed ? 0 : 1,
      verified_strikes: removed
        ? []
        : [{ cycle_date: night, source_id: 'source', source_type: 'nightly' }],
    });
  };
  global.requestAnimationFrame = (cb) => cb();
  await render(ModeratorStrikeReview, {
    memberId: 'member',
    memberName: 'Fox',
    onChanged() {
      changes++;
    },
    onClose() {},
  });
  await click('Select to remove');
  await change(document.querySelector('textarea'), 'Already corrected');
  await click('Remove strike');
  assert.equal(button('Review required').disabled, true);
  await click('Check status');
  assert.equal(changes, 1);
  assert.match(document.body.textContent, /no longer listed/);
  assert.ok(!document.body.textContent.includes('Remove strike'));
  assert.equal(removed, 1);
});

test('Desktop wake entry blocks obsolete check-ins', async () => {
  const { MemberCard } = require('../src/components/MemberCard.tsx');
  const { computeMemberState } = require('../src/lib/sleepEngine.ts');
  const { DateTime } = require('luxon');
  const wakeArgs = [];
  const showCard = (at) => {
    const member = { ...user, is_in_bed: true, in_bed_at: at };
    return render(MemberCard, {
      member,
      currentMemberId: member.id,
      previewDetails: true,
      state: computeMemberState(member, 'Asia/Kolkata', DateTime.fromISO('2026-12-31T23:30:00+05:30')),
      onWakeUp: async (...args) => {
        wakeArgs.push(args);
        return true;
      },
    });
  };
  await showCard('2026-12-31T23:00:00+05:30');
  await click('Enter Time');
  await showCard('2026-12-31T23:05:00+05:30');
  assert.equal(button('Save Wake Time').disabled, true);
  await click('Cancel');
  await click('Enter Time');
  await click('Save Wake Time');
  assert.equal(wakeArgs.length, 1);
  assert.equal(wakeArgs[0][4], '2026-12-31T23:05:00+05:30');
});
test('Only an explicit resubmit reuses the request ID after a missing record', async () => {
  const ids = [];
  let reads = 0,
    success = 0;
  global.fetch = async (path, init) => {
    if (init.method === 'POST') {
      ids.push(JSON.parse(init.body).request_id);
      throw new Error('lost reply');
    }
    if (++reads === 2) return new Response('Bad gateway', { status: 502 });
    return Response.json({ ...data, items: reads === 1 ? [] : [item] });
  };
  await render(MetastrikeModal, {
    initialCycle: night,
    onClose() {},
    onSuccess() {
      success++;
    },
  });
  await change(document.querySelector('textarea'), 'Travel');
  await click('Send request');
  await click('Check status');
  await click('Retry');
  assert.equal(success, 0);
  assert.match(document.body.textContent, /No matching request/);
  assert.equal(document.querySelector('textarea').value, 'Travel');
  assert.equal(ids.length, 1);
  assert.ok(ids[0]);
  await click('Send request');
  assert.deepEqual(ids, [ids[0], ids[0]]);
});
