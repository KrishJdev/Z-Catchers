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

const { openDiscordJournal } = await import('../src/lib/openDiscordJournal.ts');
const journalUrl = 'https://canary.discord.com/channels/1/2/3';
assert.equal(openDiscordJournal(journalUrl, assert.fail), false, 'SSR has no window');

function browser({ hidden = false, active = true, throws = false } = {}) {
  const timers = new Map();
  const launches = [];
  const recovery = [];
  const tabs = [];
  let nextTimer = 0;
  globalThis.window = Object.assign(new EventTarget(), {
    navigator: { userActivation: { isActive: active } },
    setTimeout(fn, ms) {
      assert.ok(ms >= 1000);
      timers.set(++nextTimer, fn);
      return nextTimer;
    },
    clearTimeout(id) { timers.delete(id); },
    open: (...args) => tabs.push(args),
    location: { assign: assert.fail, replace: assert.fail },
  });
  globalThis.document = Object.assign(new EventTarget(), {
    visibilityState: hidden ? 'hidden' : 'visible',
    hasFocus: () => true,
    createElement(tag) {
      assert.equal(tag, 'a');
      return { click() {
        assert.equal(this.rel, 'noopener noreferrer');
        launches.push(this.href);
        if (throws) throw Error('Protocol blocked');
      } };
    },
  });
  return {
    launches, recovery, timers, tabs,
    start: (url = journalUrl) => openDiscordJournal(url, journal => { if (journal) recovery.push(journal); }),
    flush: () => { for (const fn of timers.values()) fn(); },
  };
}

try {
  const invalid = browser();
  for (const url of ['', null, 'https://evil.test/channels/1/2', 'discord://-/channels/1/2']) {
    assert.equal(invalid.start(url), false);
  }
  assert.deepEqual(invalid.launches, []);
  assert.equal(invalid.timers.size, 0);

  for (const signal of ['blur', 'pagehide', 'visibilitychange']) {
    const b = browser();
    assert.equal(b.start(), true);
    assert.deepEqual(b.launches, ['discord://-/channels/1/2/3']);
    if (signal === 'visibilitychange') {
      document.visibilityState = 'hidden';
      document.dispatchEvent(new Event(signal));
      document.visibilityState = 'visible';
      document.dispatchEvent(new Event(signal));
    } else {
      window.dispatchEvent(new Event(signal));
    }
    window.dispatchEvent(new Event('focus'));
    assert.equal(b.timers.size, 0, signal + ' cancels recovery permanently');
    b.flush();
    assert.deepEqual(b.tabs, []);
    assert.deepEqual(b.recovery, []);
  }

  for (const active of [true, false]) {
    const b = browser({ active });
    b.start();
    assert.deepEqual(b.launches, ['discord://-/channels/1/2/3'], 'Also try notification launches without activation');
    assert.deepEqual(b.recovery, []);
    b.flush();
    assert.deepEqual(b.tabs, []);
    assert.equal(b.recovery.length, 1, 'Uncertain launch offers a choice without navigating');
    assert.equal(b.recovery[0].canonical, journalUrl);
    assert.equal(b.recovery[0].appUrl, b.launches[0]);
  }

  const hidden = browser({ hidden: true });
  hidden.start();
  assert.deepEqual(hidden.launches, []);
  assert.equal(hidden.recovery[0].canonical, journalUrl);

  const failed = browser({ throws: true });
  failed.start();
  assert.deepEqual(failed.tabs, [[journalUrl, '_blank', 'noopener,noreferrer']]);
  assert.deepEqual(failed.recovery, []);
  assert.equal(failed.timers.size, 0);

  const blocked = browser({ throws: true, active: false });
  blocked.start();
  assert.equal(blocked.recovery[0].canonical, journalUrl);
  assert.equal(blocked.timers.size, 0);

  const repeated = browser();
  repeated.start();
  repeated.start('https://ptb.discord.com/channels/4/5');
  assert.equal(repeated.timers.size, 1);
  repeated.flush();
  assert.deepEqual(repeated.recovery.map(j => j.appUrl), ['discord://-/channels/4/5']);
  repeated.start();
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(repeated.timers.size, 0);
} finally {
  delete globalThis.window;
  delete globalThis.document;
}
console.log('✅ C: browser and PWA launches, focus return, blocked protocols and recovery.');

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
assert.match(memberCardSource, /<DiscordJournalLink\s+href=\{journalUrl\}/);
assert.match(memberCardSource, /<DiscordJournalLink\s+href=\{cardFeedback\.journalUrl\}\s+className=/, 'No-device link opens the journal without a second assist');
for (const [surface, href] of [
  ['ModDrawer', 'member.journal_url'],
  ['MyScheduleModal', 'journalUrl.trim()'],
  ['SleepCalendarModal', 'resolvedProfile.journalUrl'],
]) {
  const source = read('src/components/' + surface + '.tsx').replace(/\s+/g, ' ');
  assert.ok(source.includes('<DiscordJournalLink href={' + href + '}'), surface);
}

assert.match(memberCardSource, /\{journalLink\('min-w-0 self-stretch'\)\}/, 'E8: the compact card renders the shared journal link');
assert.match(memberCardSource, /\{journalLink\('w-full'\)\}/, 'E8: the Details sheet renders the same shared journal link');

assert.match(read('src/components/ModDrawer.tsx'), /\{DISCORD_JOURNAL_REGEX\.test\(member\.journal_url\) && \(/, 'E9: ModDrawer gates the anchor on a valid url');
assert.match(read('src/components/SleepCalendarModal.tsx'), /\{DISCORD_JOURNAL_REGEX\.test\(resolvedProfile\.journalUrl\) && \(/, 'E9: SleepCalendar gates the anchor on a valid url');
console.log('✅ E: journal anchors keep the web fallback and only intercept a plain left click.');

// ---------------------------------------------------------------------------
// Suite F — nag-assist coupling
// ---------------------------------------------------------------------------
console.log('\n--- F. Nag-assist coupling ---');

assert.match(memberCardSource, /onLaunch=\{recordsJournalAssist \? handleNagJournalClick : undefined\}/);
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
assert.match(layoutSource, /<DiscordJournalHandoff>\{children\}<\/DiscordJournalHandoff>/);
assert.match(handoffSource, /OPEN_DISCORD_JOURNAL_NATIVE[\s\S]*openDiscordJournal\(event\.data\.canonical, setJournal\)[\s\S]*OPEN_DISCORD_JOURNAL_ACK/);
assert.match(handoffSource, /searchParams\.get\('action'\) === 'open-journal'[\s\S]*searchParams\.get\('journal_url'\)[\s\S]*openDiscordJournal\(journalUrl, setJournal\)/);
assert.match(handoffSource, /removeEventListener\('message', handleMessage\)/);
assert.match(handoffSource, /event\.button !== 0 \|\| event\.ctrlKey \|\| event\.metaKey \|\| event\.shiftKey \|\| event\.altKey/);
assert.match(handoffSource, /event\.preventDefault\(\);\s*onLaunch\?\.\(\);\s*openDiscordJournal\(href, showRecovery\)/);
assert.match(handoffSource, /<a href=\{journal\.appUrl\}[^>]*>\s*Open Discord\s*<\/a>/);
assert.match(handoffSource, /<a href=\{journal\.canonical\} target="_blank" rel="noopener noreferrer"[^>]*>\s*Open in browser\s*<\/a>/);
assert.doesNotMatch(handoffSource, /location\.(assign|replace)|location\.href\s*=/);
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
assert.equal((cronSource.match(/url: journalUrl,/g) || []).length, 4, 'J6: all four cron payloads use the validated target');
const cronKinds = {
  wind_down: /actions: pushActionsFor\('wind_down', journalUrl\)/,
  bedtime_hit: /actions: pushActionsFor\('bedtime_hit', journalUrl\)/,
  community_nag: /actions: pushActionsFor\('community_nag', journalUrl\)/,
  strike: /actions: pushActionsFor\('strike', journalUrl\)/,
};
for (const [kind, pattern] of Object.entries(cronKinds)) {
  assert.match(cronSource, pattern, `J6: cron dispatcher attaches ${kind} actions`);
}
assert.equal((cronSource.match(/actions: pushActionsFor\(/g) || []).length, 4, 'J6: exactly four dispatches carry actions');
assert.match(cronSource, /payload: PushPayload/, 'J6: cron uses the shared push payload');
assert.match(read('src/lib/pushServer.ts'), /actions\?: PushAction\[\]/, 'J6: the shared payload accepts actions');

const swSource = read('public/sw.js');
assert.match(swSource, /Array\.isArray\(data\.actions\)/, 'J7: the SW uses payload actions only');
assert.match(swSource, /url: data\.url \|\| '',/, "J7: the SW stores '' rather than '/'");
assert.ok(!swSource.includes('Nag in Discord'), 'J7: the SW hardcodes no default action label');

const phase35Source = read('scripts/test-phase35-pwa-phone-robustness.mjs');
assert.ok(phase35Source.includes('Array.isArray(data.actions)'), 'J8: the phase35 suite asserts payload-driven actions');
assert.ok(phase35Source.includes("!swContent.includes('Nag in Discord')"), 'J8: the phase35 suite asserts no hardcoded label');
console.log('✅ J: every push route attaches audience-appropriate actions and no route falls back to "/".');

console.log('\n🎉 Discord journal handoff and payload plumbing suites passed.');
