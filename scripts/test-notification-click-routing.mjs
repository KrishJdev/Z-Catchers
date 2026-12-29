import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { takeDashboardLaunch } from '../src/lib/dashboardLaunch.ts';
import vm from 'node:vm';

const origin = 'https://app.test';
const journal = 'https://discord.com/channels/1/2';
const worker = readFileSync('public/sw.js', 'utf8');
function click(windows, opened, action = 'in_bed', data = { url: journal }) {
  const listeners = {};
  const clients = { matchAll: async () => windows, openWindow: async url => opened.push(url) };
  const self = { location: { origin }, clients, addEventListener: (name, fn) => listeners[name] = fn };
  vm.runInNewContext(worker, { self, clients, URL, console });
  let work;
  listeners.notificationclick({ action, notification: { data, close() {} }, waitUntil(p) { work = p; } });
  assert.ok(work);
  return work;
}

const saved = { attempts: 0, inBed: false };
function write() { saved.attempts++; saved.inBed = true; }
const navigation = Promise.withResolvers();
let settled = false;
const opened = [];
const outgoing = {
  url: origin, focus: async () => {},
  postMessage(message) { if (message.action === 'in-bed') write(); }, // previous dashboard
  async navigate(url) {
    await navigation.promise;
    if (url === origin + '/?action=in-bed') write();
    return { focus: async () => { throw Error('focus denied'); } };
  },
};
const work = click([outgoing], opened).then(() => { settled = true; });
await new Promise(resolve => setImmediate(resolve));
const early = settled;
navigation.resolve();
await work;
assert.deepEqual(saved, { attempts: 0, inBed: false });
assert.equal(early, false);
assert.deepEqual(opened, []);

const deepLink = origin + '/?action=in-bed';
for (const failure of ['cold', 'reject', 'null', 'unsupported']) {
  const fallback = [];
  const client = { url: origin, focus: async () => {} };
  if (failure === 'reject') client.navigate = async () => { throw Error('closed'); };
  if (failure === 'null') client.navigate = async () => null;
  await click(failure === 'cold' ? [] : [client], fallback, 'in_bed', { url: '' });
  assert.deepEqual(fallback, [origin], failure);
}

for (const url of [deepLink, '/?action=in-bed', '/']) {
  const urls = [];
  await click([], urls, 'in_bed', { url });
  assert.deepEqual(urls, [origin]);
}

for (const visible of [true, false]) {
  const events = [];
  const tab = (id, url, visibilityState) => ({
    url, visibilityState, focus: async () => events.push('old focus'),
    async navigate(target) {
      assert.equal(target, origin);
      events.push(id);
      return { focus: async () => events.push('new focus') };
    },
  });
  await click([tab('other', 'https://other.test', 'visible'), tab('recent', origin, 'hidden'),
    tab('second', origin, visible ? 'visible' : 'hidden')], opened);
  assert.deepEqual(events, [visible ? 'second' : 'recent', 'new focus']);
  assert.deepEqual(opened, []);
}

for (const [action, data] of [
  ['in_bed', null], ['in_bed', {}], ['in_bed', { url: 42 }],
  ['in_bed', { url: 'https://evil.test' }], ['unknown', { url: deepLink }],
  ['open_journal', { url: deepLink }], ['in_bed', { url: 'https://[' }],
]) {
  const urls = [];
  await click([], urls, action, data);
  assert.deepEqual(urls, action === 'in_bed' ? [origin] : []);
}
for (const action of ['', 'open_journal']) {
  const urls = [];
  await click([], urls, action, { url: journal });
  assert.deepEqual(urls, [origin + '/?action=open-journal&journal_url=' + encodeURIComponent(journal)]);
}
for (const url of [deepLink, '/?%61ction=in-bed', '']) {
  const urls = [];
  await click([], urls, '', { url });
  assert.deepEqual(urls, [origin]);
}

let href = origin + '/?x=1&action=in-bed&x=2#sleep';
const replace = path => { href = new URL(path, origin).href; };
assert.equal(takeDashboardLaunch(href, replace), 'in-bed');
assert.equal(href, origin + '/?x=1&x=2#sleep');
assert.equal(takeDashboardLaunch(href, replace), null, 'refresh cannot replay');
for (const value of ['in-bed&action=in-bed', 'schedule&action=in-bed', 'wake-up&action=in-bed', 'in-bed-extra']) {
  assert.equal(takeDashboardLaunch(origin + '/?action=' + value, replace), null);
  assert.equal(href, origin + '/');
}
assert.equal(takeDashboardLaunch(deepLink, () => { throw Error('history blocked'); }), null);
assert.equal(takeDashboardLaunch(origin + '/?action=wake-up', replace), 'wake-up');
assert.equal(takeDashboardLaunch(origin + '/?action=schedule', replace), 'schedule');
assert.equal(takeDashboardLaunch(origin + '/?action=open-journal', assert.fail), null);
console.log('Notification navigation and single-use dashboard URL checks passed.');
