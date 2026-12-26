import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DateTime } from 'luxon';
import { createRosterRequests, readNagExpiry, shouldPollRoster, watchCooldown } from '../src/lib/rosterRefresh.ts';
import { RosterSkeleton, RosterStatus } from '../src/components/RosterFeedback.tsx';

assert.equal(shouldPollRoster(true, true, false), true);
assert.equal(shouldPollRoster(false, true, false), false);
assert.equal(shouldPollRoster(true, false, false), false);
assert.equal(shouldPollRoster(true, true, true), false);

const requests = createRosterRequests();
const old = requests.start();
const latest = requests.start();
assert.equal(old.signal.aborted, true);
assert.equal(old.current(), false);
old.finish();
assert.equal(requests.busy(), true);
assert.equal(latest.current(), true);
latest.finish();
assert.equal(requests.busy(), false);
const beforeLogout = requests.start();
requests.cancel();
assert.equal(beforeLogout.signal.aborted, true);
assert.equal(beforeLogout.current(), false);

assert.equal(readNagExpiry('today|500', 'today', 0), 500);
assert.equal(readNagExpiry('today|500', 'today', 700), 700);
assert.equal(readNagExpiry('yesterday|500', 'today', 0), 0);
assert.equal(readNagExpiry(null, 'today', 400), 400);
const original = { setTimeout, clearTimeout, now: Date.now };
try {
  let now = 1000;
  let pending;
  Date.now = () => now;
  globalThis.setTimeout = (fn, delay) => { pending = { fn, delay }; return 1; };
  globalThis.clearTimeout = () => { pending = undefined; };
  const values = [];
  const record = value => values.push(value);
  watchCooldown(0, record);
  assert.equal(pending, undefined);
  watchCooldown(2200, record);
  assert.equal(pending.delay, 200);
  now += pending.delay;
  pending.fn();
  const last = pending;
  pending = undefined;
  now += 5000;
  last.fn();
  assert.deepEqual(values, [0, 2, 1, 0]);
  assert.equal(pending, undefined);
  const stop = watchCooldown(now + 5000, record);
  stop();
  assert.equal(pending, undefined);
} finally {
  Date.now = original.now;
  globalThis.setTimeout = original.setTimeout;
  globalThis.clearTimeout = original.clearTimeout;
}

const skeleton = renderToStaticMarkup(createElement(RosterSkeleton));
assert.match(skeleton, /role="status"/);
assert.match(skeleton, /motion-safe:animate-pulse/);
assert.equal(skeleton.match(/aria-hidden="true"/g).length, 4);
const updated = DateTime.fromISO('2020-01-01T12:00:00Z').toMillis();
const status = props => renderToStaticMarkup(createElement(RosterStatus, { zone: 'Asia/Kolkata', ...props }));
assert.match(status({ failed: true, updated: null }), /load the roster.*Retry/);
assert.doesNotMatch(status({ failed: true, updated: null }), /Updated/);
assert.match(status({ failed: true, updated, retrying: true }), /last roster.*5:30 PM.*disabled.*Retrying/);
assert.match(status({ updated }), /Updated Jan 1, 5:30 PM/);
assert.doesNotMatch(status({ updated }), /Retry/);
