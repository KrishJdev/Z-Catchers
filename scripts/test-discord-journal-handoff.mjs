#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DateTime } from 'luxon';

import { MemberCard } from '../src/components/MemberCard.tsx';
import { computeMemberState } from '../src/lib/sleepEngine.ts';

console.log('🧪 Discord journal handoff: platform routing, surfaces, payload plumbing\n');

const root = process.cwd();
const read = file => readFileSync(path.join(root, file), 'utf8');

// ---------------------------------------------------------------------------
// Suite C — openDiscordJournal platform routing
// ---------------------------------------------------------------------------
console.log('--- C. openDiscordJournal platform routing ---');

const APP_HANDOFF_PROBE_MS = 1200;

function createBrowser({ userAgent = 'Mozilla/5.0 (X11; Linux x86_64)', platform = 'Linux', maxTouchPoints = 0 } = {}) {
  const listeners = new Map();
  const timers = [];
  const clickLog = [];
  const windowOpenLog = [];
  const assignLog = [];
  const removed = [];

  const anchor = {
    href: '',
    rel: '',
    click() {
      clickLog.push({ href: this.href, rel: this.rel });
    },
  };

  const window = {
    navigator: { userAgent, platform, maxTouchPoints },
    addEventListener(name, listener) { listeners.set(name, listener); },
    removeEventListener(name, listener) {
      removed.push(name);
      if (listeners.get(name) === listener) listeners.delete(name);
    },
    setTimeout(callback, delay) {
      timers.push({ callback, delay });
      return timers.length;
    },
    open(...args) { windowOpenLog.push(args); },
    location: { assign(url) { assignLog.push(url); } },
  };

  const document = {
    visibilityState: 'visible',
    addEventListener(name, listener) { listeners.set('document:' + name, listener); },
    removeEventListener(name, listener) {
      removed.push('document:' + name);
      if (listeners.get('document:' + name) === listener) listeners.delete('document:' + name);
    },
    createElement() { return anchor; },
  };

  globalThis.window = window;
  globalThis.document = document;

  return {
    listeners, timers, clickLog, windowOpenLog, assignLog, removed, anchor,
    fire(name) {
      const listener = listeners.get(name) ?? listeners.get('document:' + name);
      assert.ok(listener, `listener for ${name} is registered`);
      listener();
    },
    hide() { document.visibilityState = 'hidden'; },
    flushProbe() {
      assert.equal(timers.length, 1, 'exactly one probe timer is scheduled');
      assert.equal(timers[0].delay, APP_HANDOFF_PROBE_MS, 'probe waits 1200ms');
      timers[0].callback();
    },
  };
}

// openDiscordJournal reads globals at call time, so a fresh module instance is
// not required — but it is imported once and the globals are swapped per case.
const { openDiscordJournal } = await import('../src/lib/openDiscordJournal.ts');

{
  delete globalThis.window;
  assert.equal(openDiscordJournal('https://discord.com/channels/1/2'), false, 'C1: returns false without a window');
}

{
  const browser = createBrowser();
  assert.equal(openDiscordJournal('https://evil.com/channels/1/2'), false, 'C2: invalid url returns false');
  assert.equal(openDiscordJournal(''), false, 'C2: empty url returns false');
  assert.equal(openDiscordJournal(null), false, 'C2: null url returns false');
  assert.deepEqual(browser.clickLog, [], 'C2: invalid url does not click the app link');
  assert.deepEqual(browser.assignLog, [], 'C2: invalid url does not navigate');
  assert.equal(browser.timers.length, 0, 'C2: invalid url schedules no probe');
}

{
  const browser = createBrowser({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148' });
  assert.equal(openDiscordJournal('https://canary.discord.com/channels/1/2/3'), true, 'C3: valid url returns true');
  assert.deepEqual(browser.clickLog, [{ href: 'discord://-/channels/1/2/3', rel: 'noopener noreferrer' }], 'C3: iOS prefers the Discord app scheme');
  assert.deepEqual(browser.assignLog, [], 'C3: iOS waits for the native handoff probe before HTTPS fallback');
  assert.equal(browser.timers.length, 1, 'C3: iOS schedules the canonical HTTPS fallback');
}

{
  const browser = createBrowser({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 });
  assert.equal(openDiscordJournal('https://discord.com/channels/1/2'), true, 'C4: iPadOS routes the journal');
  assert.deepEqual(browser.clickLog, [{ href: 'discord://-/channels/1/2', rel: 'noopener noreferrer' }], 'C4: iPadOS also prefers the Discord app scheme');
  assert.equal(browser.timers.length, 1, 'C4: iPadOS retains the HTTPS fallback probe');
}

{
  const browser = createBrowser({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36' });

  assert.equal(openDiscordJournal('https://discord.com/channels/1/2/3'), true, 'C5: returns true');
  assert.deepEqual(browser.clickLog, [{ href: 'discord://-/channels/1/2/3', rel: 'noopener noreferrer' }], 'C5/C12: Android fires discord:// with noopener');
  assert.deepEqual(browser.assignLog, [], 'C5: Android never uses location.assign');
  assert.equal(browser.timers.length, 1, 'C5: Android schedules the fallback probe');
}

{
  const browser = createBrowser();
  assert.equal(openDiscordJournal('https://discord.com/channels/1/2'), true, 'C6: desktop returns true');
  assert.deepEqual(browser.clickLog, [{ href: 'discord://-/channels/1/2', rel: 'noopener noreferrer' }], 'C6: desktop fires discord://');
}

{
  const browser = createBrowser();
  openDiscordJournal('https://canary.discord.com/channels/1/2');
  browser.flushProbe();
  assert.deepEqual(
    browser.assignLog,
    ['https://canary.discord.com/channels/1/2'],
    'C7: the fallback navigates to the canonical web url without opening a popup'
  );
  assert.deepEqual(browser.windowOpenLog, [], 'C7: fallback never relies on window.open');
  assert.ok(browser.removed.includes('blur'), 'C10: blur listener removed after the probe');
  assert.ok(browser.removed.includes('document:visibilitychange'), 'C10: visibility listener removed after the probe');
}

{
  const browser = createBrowser();
  assert.equal(openDiscordJournal('https://discord.com/channels/1/2'), true, 'C8: handoff remains accepted so MemberCard cancels the native-link anchor');
  browser.fire('blur');
  browser.flushProbe();
  assert.deepEqual(browser.assignLog, [], 'C8: an ambiguous blur defers rather than suppresses HTTPS recovery');
  browser.fire('focus');
  assert.deepEqual(browser.assignLog, ['https://discord.com/channels/1/2'], 'C8: focus recovery runs the pending canonical HTTPS fallback');
  assert.ok(browser.removed.includes('blur'), 'C8: recovery removes the blur listener');
  assert.ok(browser.removed.includes('focus'), 'C8: recovery removes the focus listener');
}

{
  const browser = createBrowser();
  openDiscordJournal('https://discord.com/channels/1/2');
  browser.hide();
  browser.fire('document:visibilitychange');
  browser.flushProbe();
  assert.deepEqual(browser.assignLog, [], 'C9: a hidden document suppresses the fallback');
  assert.equal(browser.listeners.size, 0, 'C9: a hidden document also releases every probe listener');
}

{
  const browser = createBrowser();
  openDiscordJournal('https://discord.com/channels/1/2');
  assert.equal(browser.timers.length, 1, 'C11: exactly one probe is scheduled per handoff');
  browser.flushProbe();
  assert.deepEqual(browser.assignLog, ['https://discord.com/channels/1/2'], 'C11: the probe navigates to the fallback exactly once');
  assert.deepEqual(browser.windowOpenLog, [], 'C11: fallback does not invoke a popup');
  assert.deepEqual(browser.clickLog, [{ href: 'discord://-/channels/1/2', rel: 'noopener noreferrer' }], 'C11: one app-scheme click per handoff');
}

console.log('✅ C: platform routing across SSR, iOS, iPadOS, Android, desktop, and probe outcomes.');

// ---------------------------------------------------------------------------
// Suite E — four-surface click wiring (SSR contract + source guards)
// ---------------------------------------------------------------------------
console.log('\n--- E. Four-surface journal wiring ---');

const viewerTimezone = 'Asia/Kolkata';
const baseMember = {
  id: 'tokyo-fox',
  discord_username: 'Tokyo Fox',
  timezone: 'Asia/Tokyo',
  bedtime_local: '22:00',
  wake_time_local: '06:00',
  journal_url: 'https://canary.discord.com/channels/123/456/789',
  role: 'member',
  streak_days: 0,
};

function renderMemberCard(instant, overrides = {}, props = {}) {
  const target = { ...baseMember, ...overrides };
  const state = computeMemberState(target, viewerTimezone, DateTime.fromISO(instant));
  return renderToStaticMarkup(createElement(MemberCard, {
    member: target,
    currentMemberId: 'viewer',
    state,
    onToggleStar() {},
    onOpenProfile() {},
    onOpenPunishments() {},
    ...props,
  }));
}

{
  const markup = renderMemberCard('2026-11-28T12:00:00Z');
  const anchors = [...markup.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(m => m[0]);
  assert.equal(anchors.length, 1, 'E8: the compact card renders exactly one journal anchor');
  assert.ok(anchors[0].includes(`href="${baseMember.journal_url}"`), 'E1: href is the stored journal url');
  assert.match(anchors[0], /target="_blank" rel="noopener noreferrer"/, 'E2: target and rel are preserved');
}

const memberCardSource = read('src/components/MemberCard.tsx');
assert.match(memberCardSource, /onClick=\{handleJournalClick\}/, 'E3: the compact card wires the journal handler');
assert.match(memberCardSource, /const handleJournalClick = \(e: React\.MouseEvent<HTMLAnchorElement>\) => \{/, 'E4: handler signature');
assert.match(memberCardSource, /if \(e\.button !== 0 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey \|\| e\.altKey\) return;/, 'E5/E6: non-primary and modifier clicks bail out');
assert.match(memberCardSource, /if \(openDiscordJournal\(member\.journal_url\)\) \{\s*e\.preventDefault\(\);\s*\}/, 'E4/E7: preventDefault only when the handoff succeeds');
assert.match(memberCardSource, /\{journalLink\('min-w-0 self-stretch'\)\}/, 'E8: the compact card renders the shared journal link');
assert.match(memberCardSource, /\{journalLink\('w-full'\)\}/, 'E8: the Details sheet renders the same shared journal link');

const surfaceSources = {
  'src/components/ModDrawer.tsx': /if \(e\.button !== 0 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey \|\| e\.altKey\) return;\s*if \(openDiscordJournal\(member\.journal_url\)\) e\.preventDefault\(\);/,
  'src/components/MyScheduleModal.tsx': /if \(e\.button !== 0 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey \|\| e\.altKey\) return;\s*if \(openDiscordJournal\(journalUrl\.trim\(\)\)\) e\.preventDefault\(\);/,
  'src/components/SleepCalendarModal.tsx': /if \(e\.button !== 0 \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.shiftKey \|\| e\.altKey\) return;\s*if \(openDiscordJournal\(resolvedProfile\.journalUrl\)\) e\.preventDefault\(\);/,
};
for (const [file, pattern] of Object.entries(surfaceSources)) {
  const source = read(file);
  assert.match(source, /import \{ openDiscordJournal \} from '@\/lib\/openDiscordJournal';/, `E3: ${file} imports the handoff`);
  assert.match(source, pattern, `E3–E7: ${file} guards the click and only prevents default on success`);
  assert.match(source, /target="_blank"[\s\S]{0,120}rel="noopener noreferrer"/, `E2: ${file} keeps target and rel`);
}

assert.match(read('src/components/ModDrawer.tsx'), /\{DISCORD_JOURNAL_REGEX\.test\(member\.journal_url\) && \(/, 'E9: ModDrawer gates the anchor on a valid url');
assert.match(read('src/components/SleepCalendarModal.tsx'), /\{DISCORD_JOURNAL_REGEX\.test\(resolvedProfile\.journalUrl\) && \(/, 'E9: SleepCalendar gates the anchor on a valid url');
assert.match(read('src/components/MyScheduleModal.tsx'), /openDiscordJournal\(journalUrl\.trim\(\)\)/, 'E10: MyScheduleModal passes the trimmed url');
console.log('✅ E: journal anchors keep the web fallback and only intercept a plain left click.');

// ---------------------------------------------------------------------------
// Suite F — nag-assist coupling
// ---------------------------------------------------------------------------
console.log('\n--- F. Nag-assist coupling ---');

assert.match(
  memberCardSource,
  /if \(recordsJournalAssist\) \{\s*void handleNagJournalClick\(\);\s*\}/,
  'F1/F3: the assist POST is started before the handoff'
);
assert.match(
  memberCardSource,
  /if \(openDiscordJournal\(member\.journal_url\)\) \{\s*e\.preventDefault\(\);\s*\}/,
  'F3: the handoff runs after the nag call'
);
assert.match(
  memberCardSource,
  /const handleNagJournalClick = async \(\) => \{[\s\S]*fetch\('\/api\/members\/nag-assist'[\s\S]*keepalive: true,[\s\S]*body: JSON\.stringify\(\{ sleeper_id: member\.id \}\)/,
  'F1: the assist request targets the sleeper'
);
assert.match(
  memberCardSource,
  /if \(!res\.ok\) \{[\s\S]*setAssistedCycle\(current => current === cycle \? null : current\);\s*undoCount\(\);/,
  'F4: a failed assist rolls the optimistic state back'
);
assert.match(memberCardSource,
  /if \(observation === nagObservation\.current\) \{\s*setLocalNagCount\(result\.totalAssists\)/,
  'F5: a response only reconciles the same roster observation'
);
assert.match(
  memberCardSource,
  /const recordsJournalAssist = !isViewer && !isSleeping && \(isNagNow \|\| isWindingDown\);/,
  'F2: viewers and sleeping members never record an assist'
);
console.log('✅ F: assist recording is preserved and still precedes the handoff.');

// ---------------------------------------------------------------------------
// Suite G — page message bridge
// ---------------------------------------------------------------------------
console.log('\n--- G. Page message bridge ---');

const pageSource = read('src/app/page.tsx');
const layoutSource = read('src/app/layout.tsx');
const handoffSource = read('src/components/DiscordJournalHandoff.tsx');
assert.match(layoutSource, /<DiscordJournalHandoff \/>/, 'G1: handoff is available across app routes');
assert.match(handoffSource, /event\.data\?\.type !== 'OPEN_DISCORD_JOURNAL'[\s\S]*handleNotificationJournal\(event\.data\.canonical, setJournal\)[\s\S]*OPEN_DISCORD_JOURNAL_ACK/);
assert.match(handoffSource, /searchParams\.get\('action'\) === 'open-journal'[\s\S]*searchParams\.get\('journal_url'\)[\s\S]*handleNotificationJournal\(journalUrl, setJournal\)/);
assert.match(handoffSource, /worker\.removeEventListener\('message', handleMessage\)/);
assert.match(handoffSource, /<a href=\{journal\.appUrl\}[^>]*>\s*Open Discord\s*<\/a>/, 'G2: native recovery is a real clickable link');
assert.match(handoffSource, /<a href=\{journal\.canonical\}[^>]*>\s*Open in browser\s*<\/a>/, 'G2: browser recovery is a real clickable link');

const { handleNotificationJournal } = await import('../src/components/DiscordJournalHandoff.tsx');
for (const { isStandalone, isActive, visibilityState, expected } of [
  { isStandalone: true, isActive: false, visibilityState: 'visible', expected: [] },
  { isStandalone: true, isActive: true, visibilityState: 'hidden', expected: [] },
  { isStandalone: true, isActive: true, visibilityState: 'visible', expected: ['discord://-/channels/1/2/3'] },
  { isStandalone: false, isActive: false, visibilityState: 'visible', expected: ['https://canary.discord.com/channels/1/2/3'] },
]) {
  const shown = [];
  const assigned = [];
  globalThis.window = {
    navigator: { userActivation: { isActive } },
    matchMedia: () => ({ matches: isStandalone }),
    location: { assign(url) { assigned.push(url); } },
  };
  globalThis.document = { visibilityState };
  try {
    assert.equal(handleNotificationJournal('https://discord.com/channels/1', journal => shown.push(journal)), false);
    assert.equal(handleNotificationJournal('https://canary.discord.com/channels/1/2/3', journal => shown.push(journal)), true);
    assert.deepEqual(assigned, expected);
    assert.equal(shown.length, isStandalone ? 1 : 0);
    if (isStandalone) assert.equal(shown[0].canonical, 'https://canary.discord.com/channels/1/2/3');
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
}
assert.match(pageSource, /if \(event\.data\?\.type === 'PUSH_DEVICE_CHANGED'\)/, 'G3: PUSH_DEVICE_CHANGED is still handled');
assert.doesNotMatch(pageSource, /event\.data\?\.action === 'in-bed'|event\.data\.url\.includes\('action=in-bed'\)/);
assert.match(pageSource, /navigator\.serviceWorker\.removeEventListener\('message', handleSwMessage\)/, 'G5: the listener is cleaned up');
console.log('✅ G: warm and cold notification links have the same activation-aware recovery.');

// ---------------------------------------------------------------------------
// Suite J — push payload plumbing
// ---------------------------------------------------------------------------
console.log('\n--- J. Push payload plumbing ---');

const { pushActionsFor } = await import('../src/lib/pushActions.ts');

{
  const payload = {
    title: 't',
    body: 'b',
    url: 'https://discord.com/channels/1/2',
    actions: pushActionsFor('community_nag', 'https://discord.com/channels/1/2'),
  };
  const serialized = JSON.parse(JSON.stringify(payload));
  assert.deepEqual(serialized.actions, payload.actions, 'J1: actions survive JSON serialization');
  for (const kind of ['wind_down', 'bedtime_hit', 'community_nag', 'wake_nag', 'strike', 'test']) {
    for (const action of pushActionsFor(kind, payload.url)) {
      assert.deepEqual(
        Object.keys(action).sort(),
        ['action', 'title'],
        `J2: ${kind} actions are plain, JSON-safe objects`
      );
    }
  }
}

const testPushSource = read('src/app/api/push/test/route.ts');
assert.match(testPushSource, /\.select\('id, journal_url'\)/, 'J3: the test route loads the tester journal');
assert.match(testPushSource, /const url = getDiscordJournalUrl\(owner\.journal_url\);/, 'J3: the test route validates its push target');
assert.ok(!/const url = '\/'/.test(testPushSource), "J3: the test route never sends '/'");
assert.match(testPushSource, /actions: pushActionsFor\('test', url\)/, 'J3: the test route attaches test actions');

const nagNotifSource = read('src/app/api/members/nag-notif/route.ts');
assert.match(nagNotifSource, /const journalUrl = getDiscordJournalUrl\(targetMember\.journal_url\);/, 'J4: the nag route validates the sleeper journal URL');
assert.match(nagNotifSource, /url: journalUrl \|\| '',/, "J4: the nag push uses an empty safe fallback, not '/'");
assert.ok(!nagNotifSource.includes("journalUrl || '/"), "J4: the nag route never falls back to the dashboard");
assert.match(
  nagNotifSource,
  /actions: pushActionsFor\(isWakeUpNag \? 'wake_nag' : 'bedtime_hit', journalUrl\)/,
  'J4: wake-up nags differ from bedtime nags'
);
assert.match(nagNotifSource, /const \{ target_member_id, type = 'bedtime' \} = body;/, 'J4: an absent type defaults to bedtime');
assert.match(nagNotifSource, /\.eq\('member_id', targetMember\.id\)/, 'J5: the push goes to the sleeper subscriptions');

const cronSource = read('src/lib/cronDispatcher.ts');
assert.match(cronSource, /const journalUrl = getDiscordJournalUrl\(member\.journal_url\);/);
assert.equal((cronSource.match(/url: journalUrl,/g) || []).length, 4, 'J6: all four regular cron payloads use the validated target');
const cronKinds = {
  wind_down: /actions: pushActionsFor\('wind_down', journalUrl\)/,
  bedtime_hit: /actions: pushActionsFor\('bedtime_hit', journalUrl\)/,
  community_nag: /actions: pushActionsFor\('community_nag', journalUrl\)/,
  strike: /actions: pushActionsFor\('strike', journalUrl\)/,
};
for (const [kind, pattern] of Object.entries(cronKinds)) {
  assert.match(cronSource, pattern, `J6: cron dispatcher attaches ${kind} actions`);
}
assert.equal((cronSource.match(/actions: pushActionsFor\(/g) || []).length, 5, 'J6: regular alerts and snoozed reminders carry actions');
const followUp = cronSource.slice(cronSource.indexOf("rpc('claim_snoozes'"));
assert.match(followUp, /const url = getDiscordJournalUrl\(fresh\.member\.journal_url\);/);
assert.match(followUp, /actions: pushActionsFor\('bedtime_hit', url\)/);
assert.doesNotMatch(followUp, /snooze:/, 'J6: snoozed reminders cannot schedule another snooze');
assert.match(cronSource, /payload: PushPayload/, 'J6: cron uses the shared push payload');
assert.match(read('src/lib/pushServer.ts'), /actions\?: PushAction\[\]/, 'J6: the shared payload accepts actions');

const swSource = read('public/sw.js');
assert.match(swSource, /actions: Array\.isArray\(data\.actions\) \? data\.actions : \[\],/, 'J7: the SW renders payload actions verbatim');
assert.match(swSource, /url: data\.url \|\| '',/, "J7: the SW stores '' rather than '/'");
assert.ok(!swSource.includes('Nag in Discord'), 'J7: the SW hardcodes no default action label');

const phase35Source = read('scripts/test-phase35-pwa-phone-robustness.mjs');
assert.ok(phase35Source.includes('Array.isArray(data.actions)'), 'J8: the phase35 suite asserts payload-driven actions');
assert.ok(phase35Source.includes("!swContent.includes('Nag in Discord')"), 'J8: the phase35 suite asserts no hardcoded label');
console.log('✅ J: every push route attaches audience-appropriate actions and no route falls back to "/".');

console.log('\n🎉 Discord journal handoff and payload plumbing suites passed.');
