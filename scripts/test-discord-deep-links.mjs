#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import path from 'node:path';

import {
  parseJournalUrl,
  toDiscordAppUrl,
} from '../src/lib/discordLinks.ts';
import { pushActionsFor } from '../src/lib/pushActions.ts';
import { handleNotificationJournal } from '../src/components/DiscordJournalHandoff.tsx';

console.log('🧪 Discord journal deep links + push action audiences\n');

// ---------------------------------------------------------------------------
// Suite A — parseJournalUrl input matrix
// ---------------------------------------------------------------------------
console.log('--- A. parseJournalUrl ---');

const channel = parseJournalUrl('https://discord.com/channels/123/456');
assert.ok(channel, 'A1: channel-only URL parses');
assert.equal(channel.guildId, '123');
assert.equal(channel.channelId, '456');
assert.equal(channel.messageId, null);
assert.equal(channel.canonical, 'https://discord.com/channels/123/456');

const message = parseJournalUrl('https://discord.com/channels/123/456/789');
assert.ok(message, 'A2: message URL parses');
assert.equal(message.messageId, '789', 'A2: messageId has no leading slash');
assert.equal(message.canonical, 'https://discord.com/channels/123/456/789');

const ptb = parseJournalUrl('https://ptb.discord.com/channels/123/456');
assert.ok(ptb, 'A3: ptb host accepted');
assert.equal(ptb.canonical, 'https://ptb.discord.com/channels/123/456', 'A3: preserve the PTB web fallback');

const canary = parseJournalUrl('https://canary.discord.com/channels/123/456/789');
assert.ok(canary, 'A4: canary host accepted');
assert.equal(canary.canonical, 'https://canary.discord.com/channels/123/456/789', 'A4: preserve the Canary web fallback');

assert.ok(parseJournalUrl('  https://discord.com/channels/1/2  '), 'A5: surrounding whitespace trimmed');


assert.equal(toDiscordAppUrl('1', '2'), 'discord://-/channels/1/2', 'A7: app url shape');
assert.equal(toDiscordAppUrl('1', '2', '3'), 'discord://-/channels/1/2/3', 'A7: app url with message');
assert.ok(!toDiscordAppUrl('1', '2').includes('https'), 'A7: app url is not https');
assert.ok(!toDiscordAppUrl('1', '2').includes('//-//'), 'A7: app url has no doubled slash');

const rejections = [
  ['A8 http scheme', 'http://discord.com/channels/1/2'],
  ['A9 foreign host', 'https://evil.com/channels/1/2'],
  ['A10 non-numeric ids', 'https://discord.com/channels/abc/def'],
  ['A11 missing channel', 'https://discord.com/channels/123'],
  ['A12 trailing slash', 'https://discord.com/channels/123/456/'],
  ['A13 query string', 'https://discord.com/channels/123/456?x=1'],
  ['A13 hash fragment', 'https://discord.com/channels/123/456#foo'],
  ['A14 extra segments', 'https://discord.com/channels/1/2/3/4'],
  ['A15 webhook url', 'https://discord.com/api/webhooks/1/token'],
  ['A16 legacy discordapp host', 'https://discordapp.com/channels/1/2'],
  ['A17 empty string', ''],
  ['A17 null', null],
  ['A17 undefined', undefined],
];
for (const [label, raw] of rejections) {
  assert.equal(parseJournalUrl(raw), null, `${label} is rejected`);
}
console.log(`✅ A: 17 criteria — accepted 5 valid forms, rejected ${rejections.length} invalid forms.`);

// ---------------------------------------------------------------------------
// Suite B — regex parity / drift guard
// ---------------------------------------------------------------------------
console.log('\n--- B. Regex drift guard ---');

const root = process.cwd();
const swSource = readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');

const PARITY_FIXTURES = [
  'https://discord.com/channels/123/456',
  'https://discord.com/channels/123/456/789',
  'https://ptb.discord.com/channels/1/2',
  'https://canary.discord.com/channels/1/2/3',
  'http://discord.com/channels/1/2',
  'https://evil.com/channels/1/2',
  'https://discord.com/channels/abc/def',
  'https://discord.com/channels/123',
  'https://discord.com/channels/123/456/',
  'https://discord.com/channels/123/456?x=1',
  'https://discord.com/channels/1/2/3/4',
  'https://discord.com/api/webhooks/1/token',
  'https://discordapp.com/channels/1/2',
];

// Extract the SW regex literal and rebuild it so we can evaluate it here.
const swPatternLiteral = swSource.match(/const DISCORD_JOURNAL_PATTERN = (\/.*\/);/);
assert.ok(swPatternLiteral, 'B2: service worker declares DISCORD_JOURNAL_PATTERN');
const swPattern = eval(swPatternLiteral[1]);
for (const fixture of PARITY_FIXTURES) {
  assert.equal(
    swPattern.test(fixture),
    parseJournalUrl(fixture) !== null,
    `B1: SW and parser agree on ${fixture}`
  );
}
console.log('✅ B1/B2: service worker pattern matches parseJournalUrl on all fixtures.');

const legacyRegexFiles = [
  'src/app/join/page.tsx',
  'src/app/api/members/route.ts',
  'src/app/api/mod/route.ts',
  'src/app/api/auth/claim-profile/route.ts',
  'src/app/api/members/update-schedule/route.ts',
  'src/components/ModDrawer.tsx',
  'src/components/MyScheduleModal.tsx',
  'src/components/SleepCalendarModal.tsx',
];
for (const file of legacyRegexFiles) {
  const source = readFileSync(path.join(root, file), 'utf8');
  const literal = source.match(/const DISCORD_JOURNAL_REGEX = (\/.*\/);/);
  assert.ok(literal, `B3: ${file} declares DISCORD_JOURNAL_REGEX`);
  const regex = eval(literal[1]);
  for (const fixture of PARITY_FIXTURES) {
    assert.equal(
      regex.test(fixture),
      parseJournalUrl(fixture) !== null,
      `B3: ${file} agrees on ${fixture}`
    );
  }
}
console.log(`✅ B3: ${legacyRegexFiles.length} inline regexes agree with the canonical parser.`);

// ---------------------------------------------------------------------------
// Suite I — pushActionsFor audience matrix
// ---------------------------------------------------------------------------
console.log('\n--- I. pushActionsFor audience matrix ---');

const validJournalUrl = 'https://discord.com/channels/1/2';
const ids = kind => pushActionsFor(kind, validJournalUrl).map(a => a.action);
const titles = kind => pushActionsFor(kind, validJournalUrl).map(a => a.title);

assert.deepEqual(titles('wind_down'), ['🛌 I\'m in Bed', '📖 Open My Journal'], 'I1: wind_down labels');
assert.deepEqual(ids('wind_down'), ['in_bed', 'open_journal'], 'I1: wind_down ids');
assert.deepEqual(ids('bedtime_hit'), ['in_bed', 'open_journal'], 'I2: bedtime_hit ids');
assert.deepEqual(titles('bedtime_hit'), titles('wind_down'), 'I2: bedtime_hit labels');

assert.deepEqual(ids('community_nag'), ['open_journal'], 'I3: community_nag has one action');
assert.deepEqual(titles('community_nag'), ['💬 Nag in Discord'], 'I3: community_nag label');
assert.ok(!ids('community_nag').includes('in_bed'), 'I4: community_nag never exposes in_bed');

for (const kind of ['wake_nag', 'strike', 'test']) {
  assert.deepEqual(ids(kind), ['open_journal'], `I5: ${kind} has a single journal action`);
  assert.deepEqual(titles(kind), ['📖 Open My Journal'], `I5: ${kind} label`);
}

const allKinds = ['wind_down', 'bedtime_hit', 'community_nag', 'wake_nag', 'strike', 'test'];
for (const kind of allKinds) {
  const actions = pushActionsFor(kind, validJournalUrl);
  assert.ok(actions.length > 0, `I8: ${kind} returns a non-empty array for a valid journal`);
  assert.ok(actions.length <= 2, `I7: ${kind} fits the Chrome two-action cap`);
  for (const action of actions) {
    assert.ok(['in_bed', 'open_journal'].includes(action.action), `I9: ${kind} id is one the SW handles`);
    assert.equal(typeof action.title, 'string', `I2: ${kind} title is a string`);
  }
}
assert.equal(pushActionsFor('wind_down', validJournalUrl)[0].action, 'in_bed', 'I6: wind_down primary is in_bed first');
assert.equal(pushActionsFor('community_nag', validJournalUrl)[0].title, '💬 Nag in Discord', 'I6: community_nag primary is the nag');
for (const invalidUrl of ['', 'https://evil.com/channels/1/2', null, undefined]) {
  assert.deepEqual(pushActionsFor('wind_down', invalidUrl).map(action => action.action), ['in_bed'], 'I11: invalid journals preserve only the eligible in-bed action');
  assert.deepEqual(pushActionsFor('bedtime_hit', invalidUrl).map(action => action.action), ['in_bed'], 'I11: invalid journals preserve in-bed on bedtime alerts');
  for (const kind of ['community_nag', 'wake_nag', 'strike', 'test']) {
    assert.deepEqual(pushActionsFor(kind, invalidUrl), [], `I11: ${kind} hides journal action for ${invalidUrl ?? 'missing url'}`);
  }
}

for (const kind of ['wind_down', 'bedtime_hit', 'wake_nag', 'strike', 'test']) {
  assert.ok(
    !titles(kind).some(title => title.includes('Nag in Discord')),
    `I10: ${kind} is addressed to the sleeper, so it must not say "Nag in Discord"`
  );
}
assert.ok(titles('community_nag')[0].includes('Nag in Discord'), 'I10: community_nag is the helper action');
console.log(`✅ I: ${allKinds.length} kinds × 10 criteria — audience wording and caps verified.`);

// ---------------------------------------------------------------------------
// Suite D — service worker push + notificationclick
// ---------------------------------------------------------------------------
console.log('\n--- D. Service worker push + notificationclick ---');

// Values built inside runInNewContext carry that realm's prototypes, so compare
// them through JSON to avoid spurious deepStrictEqual prototype mismatches.
const plain = value => JSON.parse(JSON.stringify(value));

class TestMessageChannel {
  constructor() {
    this.port1 = { onmessage: null, close() {} };
    this.port2 = { postMessage: data => this.port1.onmessage?.({ data }), close() {} };
  }
}

function loadServiceWorker({ windowClients = [], origin = 'https://app.test' } = {}) {
  const listeners = new Map();
  const shown = [];
  const opened = [];
  const focused = [];
  const posted = [];
  const navigated = [];

  const clients = {
    matchAll: async () => windowClients,
    openWindow: async url => {
      opened.push(url);
    },
  };

  runInNewContext(swSource, {
    self: {
      addEventListener: (name, listener) => listeners.set(name, listener),
      location: { origin },
      registration: {
        showNotification: async (title, options) => {
          shown.push({ title, options });
        },
      },
      clients,
      skipWaiting: async () => {},
    },
    clients,
    caches: { keys: async () => [], open: async () => ({ addAll: async () => {}, put: async () => {}, match: async () => undefined }), match: async () => undefined, delete: async () => true },
    indexedDB: { open: () => ({ onupgradeneeded: null, onsuccess: null, onerror: null }) },
    crypto: { randomUUID: () => 'uuid', getRandomValues: () => new Uint8Array(32) },
    fetch: async () => new Response('{}', { status: 200 }),
    Response,
    URL,
    MessageChannel: TestMessageChannel,
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    windowClients,
    opened,
    focused,
    posted,
    navigated,
  });

  const dispatch = async (name, event) => {
    let finished;
    listeners.get(name)({ ...event, waitUntil: promise => { finished = promise; } });
    if (finished) await finished;
  };

  return { listeners, shown, opened, focused, posted, navigated, dispatch };
}

const showPush = async (payload) => {
  const harness = loadServiceWorker();
  await harness.dispatch('push', {
    data: { json: () => payload },
  });
  assert.equal(harness.shown.length, 1, 'D: push shows exactly one notification');
  return harness.shown[0].options;
};

const payloadActions = [
  { action: 'in_bed', title: "🛌 I'm in Bed" },
  { action: 'open_journal', title: '📖 Open My Journal' },
];
const rendered = await showPush({ title: 't', body: 'b', url: 'https://discord.com/channels/1/2', actions: payloadActions });
assert.deepEqual(plain(rendered.actions), payloadActions, 'D1: payload actions render verbatim, same order and titles');
assert.equal(rendered.data.url, 'https://discord.com/channels/1/2', 'D4: payload url is stored');

const noActions = await showPush({ title: 't', body: 'b', url: 'https://discord.com/channels/1/2' });
assert.deepEqual(plain(noActions.actions), [], 'D2: missing actions renders zero buttons, not a hardcoded default');

const nullActions = await showPush({ title: 't', body: 'b', actions: null });
assert.deepEqual(plain(nullActions.actions), [], 'D3: null actions renders zero buttons');
const stringActions = await showPush({ title: 't', body: 'b', actions: 'nope' });
assert.deepEqual(plain(stringActions.actions), [], 'D3: non-array actions renders zero buttons');

const noUrl = await showPush({ title: 't', body: 'b' });
assert.equal(noUrl.data.url, '', "D5: missing url becomes '' and never '/'");

assert.ok(swSource.includes('Array.isArray(data.actions)'), 'D6: SW renders actions from the payload');
assert.ok(!swSource.includes('Nag in Discord'), 'D6: SW hardcodes no "Nag in Discord" default');

async function click({ action, url, windowClients }) {
  const harness = loadServiceWorker({ windowClients });
  const notification = { closeCalled: false, close() { this.closeCalled = true; }, data: { url } };
  await harness.dispatch('notificationclick', { action, notification });
  return { ...harness, notification };
}

const appClient = (origin = 'https://app.test', { acknowledge = true } = {}) => ({
  url: origin + '/',
  events: [],
  async focus() { await Promise.resolve(); this.focused = true; this.events.push('focus'); return this; },
  navigate(url) { this.navigatedUrl = url; this.events.push('navigate'); return Promise.resolve(this); },
  postMessage(message, ports) {
    this.events.push('message');
    this.message = message;
    if (acknowledge) ports?.[0]?.postMessage({ type: 'OPEN_DISCORD_JOURNAL_ACK' });
  },
});

{
  const client = appClient();
  const result = await click({
    action: 'open_journal',
    url: 'https://discord.com/channels/1/2',
    windowClients: [client],
  });
  assert.ok(result.notification.closeCalled, 'D7: notification.close() is called');
  assert.deepEqual(client.events, ['focus', 'message'], 'D8: the live window is focused before delivery');
  assert.deepEqual(plain(client.message), {
    type: 'OPEN_DISCORD_JOURNAL',
    canonical: 'https://discord.com/channels/1/2',
  }, 'D8/D16: message shape is exactly {type, canonical} with the raw payload url');
  assert.equal(result.opened.length, 0, 'D8: no openWindow when the page can run the handoff');
  assert.equal(client.navigatedUrl, undefined, 'D8: an acknowledging receiver is reused without navigation');
}

{
  const result = await click({
    action: 'open_journal',
    url: 'https://discord.com/channels/1/2',
    windowClients: [],
  });
  assert.equal(result.opened.length, 1, 'D9: cold start opens the app entry point');
  const launchUrl = new URL(result.opened[0]);
  assert.equal(launchUrl.origin, 'https://app.test', 'D9: cold start stays on the app origin');
  assert.equal(launchUrl.searchParams.get('action'), 'open-journal', 'D9: cold start carries the journal action');
  assert.equal(launchUrl.searchParams.get('journal_url'), 'https://discord.com/channels/1/2', 'D9: cold start carries the validated journal URL');
  assert.equal(result.opened[0].includes('https://discord.com/channels/1/2?'), false, 'D9: the journal URL is safely encoded as a query parameter');
}

{
  const client = appClient();
  const result = await click({ action: 'open_journal', url: 'https://evil.com/x', windowClients: [client] });
  assert.ok(client.focused, 'D10: invalid journal url focuses the app');
  assert.equal(client.message, undefined, 'D10: no journal handoff message');
  assert.equal(result.opened.length, 0, 'D10: never opens the dashboard');
}

{
  const client = appClient();
  const result = await click({ action: 'open_journal', url: undefined, windowClients: [client] });
  assert.ok(client.focused, 'D11: empty url focuses the app');
  assert.equal(client.message, undefined, 'D11: no handoff message');
  assert.deepEqual(plain(result.opened), [], "D11: never opens '/'");
}

{
  const result = await click({ action: 'open_journal', url: undefined, windowClients: [] });
  assert.deepEqual(plain(result.opened), [], 'D12: a missing journal button target never opens the dashboard');
  const bodyTap = await click({ action: '', url: undefined, windowClients: [] });
  assert.deepEqual(plain(bodyTap.opened), ['https://app.test'], 'D12: an ordinary notification without a target opens the app');
}

{
  const client = appClient();
  const result = await click({ action: 'in_bed', url: 'https://discord.com/channels/1/2', windowClients: [client] });
  assert.ok(client.focused, 'D13: in_bed focuses the window');
  assert.equal(client.navigatedUrl, 'https://app.test/?action=in-bed', 'D13: in_bed navigates to the deep link');
  assert.deepEqual(plain(client.message), {
    type: 'NOTIFICATION_ACTION',
    url: 'https://app.test/?action=in-bed',
    action: 'in-bed',
  }, 'D13: in_bed postMessage shape unchanged');
  assert.equal(result.opened.length, 0, 'D13: in_bed does not open a new window');
  const coldResult = await click({ action: 'in_bed', url: 'https://discord.com/channels/1/2', windowClients: [] });
  assert.deepEqual(coldResult.opened, ['https://app.test/?action=in-bed'], 'D13: check-in also takes precedence on cold launch');
}

{
  const client = appClient();
  const result = await click({ action: undefined, url: 'https://app.test/somewhere', windowClients: [client] });
  assert.ok(client.focused, 'D14: internal url focuses the window');
  assert.equal(client.navigatedUrl, 'https://app.test/somewhere', 'D14: internal url navigates in place');
  assert.equal(client.message.action, undefined, 'D14: internal url carries no in-bed action');
  assert.equal(result.opened.length, 0, 'D14: internal url does not open a window');
}

{
  const shown = [];
  const locationAssignments = [];
  globalThis.window = {
    navigator: { userActivation: { isActive: false } },
    matchMedia: () => ({ matches: true }),
    location: { assign(url) { locationAssignments.push(url); } },
  };
  try {
    const client = {
      ...appClient(),
      postMessage(message, ports) {
        assert.equal(this.focused, true, 'D15: worker awaits focus before posting to a warm client');
        this.message = message;
        assert.ok(handleNotificationJournal(message.canonical, journal => shown.push(journal)));
        ports?.[0]?.postMessage({ type: 'OPEN_DISCORD_JOURNAL_ACK' });
      },
    };
    const url = 'https://ptb.discord.com/channels/1/2/3';
    const result = await click({ action: '', url: '  ' + url + '  ', windowClients: [client] });
    assert.equal(result.opened.length, 0, 'D15: a warm body tap reuses the focused app');
    assert.equal(client.message?.type, 'OPEN_DISCORD_JOURNAL');
    assert.equal(shown[0].appUrl, 'discord://-/channels/1/2/3');
    assert.equal(shown[0].canonical, url);
    assert.deepEqual(locationAssignments, [], 'D15: a notification message alone does not attempt scripted navigation');
  } finally {
    delete globalThis.window;
  }
}

for (const url of ['https://discord.com/channels/1', 'https://[', 'https://example.test/channels/1/2']) {
  const result = await click({ action: '', url, windowClients: [] });
  assert.deepEqual(result.opened, [], 'D15: previously delivered malformed or external URLs never open from body taps');
}

{
  const client = appClient();
  const result = await click({ action: '', url: 'https://discord.com/channels/1', windowClients: [client] });
  assert.equal(client.focused, true);
  assert.equal(client.navigatedUrl, undefined);
  assert.equal(client.message, undefined);
  assert.deepEqual(result.opened, []);
}

{
  const staleClient = appClient('https://app.test', { acknowledge: false });
  const result = await click({
    action: 'open_journal',
    url: 'https://discord.com/channels/1/2',
    windowClients: [staleClient],
  });
  assert.equal(new URL(staleClient.navigatedUrl).searchParams.get('action'), 'open-journal', 'D16: a non-acknowledging receiver is navigated to the journal entry point');
  assert.equal(new URL(staleClient.navigatedUrl).searchParams.get('journal_url'), 'https://discord.com/channels/1/2', 'D16: the fallback preserves the validated journal URL');
  assert.equal(staleClient.focused, true, 'D16: the successfully navigated stale client is focused');
  assert.deepEqual(staleClient.events, ['focus', 'message', 'navigate', 'focus'], 'D16: successful recovery navigation awaits focus on the returned client');
  assert.equal(result.opened.length, 0, 'D16: a navigable stale client is reused for fallback');
}

{
  const staleClient = appClient('https://app.test', { acknowledge: false });
  staleClient.navigate = function (url) {
    this.navigatedUrl = url;
    this.events.push('navigate');
    return Promise.resolve(null);
  };
  const result = await click({
    action: 'open_journal',
    url: 'https://discord.com/channels/1/2',
    windowClients: [staleClient],
  });
  assert.equal(result.opened.length, 1, 'D16: failed navigation falls back to clients.openWindow');
  const launchUrl = new URL(result.opened[0]);
  assert.equal(launchUrl.searchParams.get('action'), 'open-journal', 'D16: openWindow preserves the journal entry action');
  assert.equal(launchUrl.searchParams.get('journal_url'), 'https://discord.com/channels/1/2', 'D16: openWindow preserves the validated journal URL');
}

{
  const closedClient = appClient();
  closedClient.focus = async () => { throw new Error('Client closed'); };
  const result = await click({
    action: 'open_journal',
    url: 'https://canary.discord.com/channels/1/2/3',
    windowClients: [closedClient],
  });
  assert.equal(closedClient.message, undefined, 'D16: a failed focus does not post into a closed client');
  assert.equal(new URL(result.opened[0]).searchParams.get('journal_url'), 'https://canary.discord.com/channels/1/2/3',
    'D16: a failed focus falls back to opening an app window for the exact journal');
}

assert.ok(swSource.includes('JOURNAL_RECEIVER_ACK_TIMEOUT_MS'), 'D17: the worker waits for a receiver acknowledgement');
assert.ok(!/console\.log\(rawUrl\)/.test(swSource), 'D18: the stray rawUrl console.log is gone');
console.log('✅ D: push renders payload actions verbatim; click covers all eight branches.');

console.log('\n🎉 Discord deep-link and push-action suites passed.');
