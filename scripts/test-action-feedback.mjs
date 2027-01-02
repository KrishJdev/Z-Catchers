import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fetchMetastrikes, memberMetastrikesEndpoint, moderatorMetastrikesEndpoint, metastrikeFailure } from '../src/lib/metastrikeScreens.ts';
import { staffWriteError } from '../src/lib/moderation.ts';
import { checkModRecord, matchesTaskResult, modFailure, modIssue } from '../src/lib/modFeedback.ts';
import { modRoute } from '../src/lib/modResponse.ts';
import { memberResponse } from '../src/lib/memberResponse.ts';
import { memberWriteError, responseError, errorStatus } from '../src/lib/errors.ts';
import { apiError, errorFeedback } from '../src/lib/errorMessages.ts';
import { ActionFeedback } from '../src/components/ActionFeedback.tsx';

const render = (feedback, props = {}) => renderToStaticMarkup(React.createElement(ActionFeedback, { feedback, ...props }));
assert.match(render(errorFeedback({ code: 'OFFLINE' })), /text-status-amber/);
for (const code of Object.keys(errorStatus)) {
  if (code === 'OFFLINE') continue;
  const { status, body } = apiError({ code });
  assert.equal(body.success, false);
  assert.equal(body.error, errorFeedback({ code }).message);
  assert.equal(responseError(status, body).code, code);
}
for (const unsafe of [null, 'proxy HTML', { code: 'constructor' }, { code: 'UNAUTHORIZED', error: 'SQL detail' }]) {
  const issue = responseError(503, unsafe, { fallback: 'HISTORY_UNAVAILABLE' });
  assert.equal(issue.code, 'HISTORY_UNAVAILABLE');
  assert.doesNotMatch(render(errorFeedback(issue)), /SQL detail|proxy HTML|Sign in/);
}
const sanitized = apiError({ code: 'RATE_LIMITED', retryAfterSeconds: 'private', internal: 'private' });
assert.doesNotMatch(JSON.stringify(sanitized), /private/);
const limit = responseError(429, { cooldownSeconds: 5 }, { retryAfter: '222' });
assert.equal(errorFeedback(limit).message, 'Try again in 3m 42s.');
assert.equal(errorFeedback(responseError(429, { cooldownSeconds: 60 })).message, 'Try again in 1m.');
assert.equal(responseError(429, { cooldownSeconds: -4 }).retryAfterSeconds, undefined);
assert.equal(responseError(403, null).code, 'FORBIDDEN');
assert.equal(responseError(409, null).code, 'STATUS_CHANGED');
assert.match(render(errorFeedback(responseError(401, null))), /href="\/api\/auth\/discord"/);
const actions = { retry() {}, checkStatus() {} };
for (const status of [0, 408, 503]) {
  const html = render(errorFeedback(responseError(status, null, { write: true })), { actions });
  assert.match(html, /Check status/);
  assert.doesNotMatch(html, />Retry</);
}
const alert = render(errorFeedback({ code: 'OFFLINE' }), { actions, busy: true });
assert.match(alert, /role="alert"/);
assert.match(alert, /disabled/);
assert.match(alert, /type="button"/);
for (const tone of ['success', 'info']) {
  assert.match(render({ tone, message: 'Saved' }), /role="status"/);
}
const settings = memberResponse('INVALID_SETTINGS');
for (const status of [401, 403, 409, 429, 500, 503]) {
  const res = settings({ error: 'private SQL', message: 'private SQL' }, { status });
  const body = await res.json();
  assert.equal(res.status, status);
  assert.doesNotMatch(JSON.stringify(body), /private SQL/);
  assert.equal(body.success, false);
  assert.equal(memberWriteError(res, body).code, status >= 500 ? 'SAVE_UNCONFIRMED' : body.code);
}
assert.equal(memberWriteError().code, 'SAVE_UNCONFIRMED');
assert.equal(memberWriteError(new Response('not JSON'), null).code, 'SAVE_UNCONFIRMED');
const validation = settings({ error: 'Check your times.' }, { status: 400 });
assert.equal(memberWriteError(validation, await validation.json()).code, 'INVALID_SETTINGS');
const reminder = memberResponse('INVALID_REMINDER');
const rejected = reminder({ code: 'REMINDER_FAILED' }, { status: 503 });
assert.equal(memberWriteError(rejected, await rejected.json(), 'INVALID_REMINDER').code, 'REMINDER_FAILED');
assert.equal(memberWriteError(rejected, { code: 'REMINDER_FAILED' }).code, 'SAVE_UNCONFIRMED');
const limited = reminder({ cooldownSeconds: 30 }, { status: 429, headers: { 'Retry-After': '15' } });
const limitedBody = await limited.json();
assert.equal(limitedBody.retryAfterSeconds, 15);
assert.equal(limited.headers.get('Cache-Control'), 'private, no-store');
assert.equal(memberWriteError(limited, limitedBody).retryAfterSeconds, 15);
// Exercise each route without a session or database access.
for (const [route, code] of [
  ['in-bed', 'INVALID_SLEEP'], ['quick-sleep', 'INVALID_SLEEP'], ['wake-up', 'UNAUTHORIZED'],
  ['update-schedule', 'INVALID_SETTINGS'], ['cancel-pending', 'INVALID_SETTINGS'],
  ['nag-notif', 'INVALID_REMINDER'],
]) {
  const { POST } = await import(`../src/app/api/members/${route}/route.ts`);
  const response = await POST(new Request(`http://localhost:3000/api/members/${route}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  }));
  const body = await response.json();
  assert.equal(response.status, errorStatus[code], route);
  assert.equal(body.code, code, route);
  assert.equal(body.success, false, route);
  assert.equal(typeof body.error, 'string', route);
}
const { GET } = await import('../src/app/api/members/sleep-history/route.ts');
const result = await GET(new Request('http://localhost:3000/api/members/sleep-history'));
assert.equal(result.status, 401);
assert.match(result.headers.get('cache-control'), /private, no-store/);
assert.deepEqual(await result.json(), apiError({ code: 'UNAUTHORIZED' }).body);
console.log('Shared action feedback and sleep-history error contract passed.');


const staffLink = render(modFailure(new Response(null, { status: 428 })), {
  signInHref: '/api/auth/discord?prompt=consent',
});
assert.match(staffLink, /href="\/api\/auth\/discord\?prompt=consent"/);
assert.equal(modIssue(403).code, 'FORBIDDEN');
assert.equal(modIssue(409).code, 'STATUS_CHANGED');
assert.equal(modIssue(404).code, 'MOD_TARGET_MISSING');
assert.equal(modIssue(503, { code: 'PUNISHMENT_ROLLOUT_CLOSED' }, null, true).code, 'PUNISHMENT_ROLLOUT_CLOSED');
assert.equal(modIssue(500, { code: 'PUNISHMENT_ROLLOUT_CLOSED' }, null, true).code, 'SAVE_UNCONFIRMED');
for (const status of [200, 408, 500, 502, 503]) {
  assert.equal(modFailure(new Response(null, { status })).recovery, 'checkStatus');
}
assert.equal(modFailure().recovery, 'checkStatus');
assert.equal(modFailure(undefined, null, false).recovery, 'retry');
const request = new Request('http://localhost:3000/api/mod');
for (const status of [400, 401, 403, 404, 409, 428, 429, 500, 502, 503]) {
  const route = modRoute(async () => Response.json({ error: 'private SQL', message: 'private token' },
    { status, headers: { 'Retry-After': '45' } }));
  const response = await route(request);
  const body = await response.json();
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(body.success, false);
  assert.doesNotMatch(JSON.stringify(body), /private SQL|private token/);
  if (status === 429) assert.equal(body.retryAfterSeconds, 45);
}
const thrown = await modRoute(async () => { throw new Error('private SQL'); })(request);
assert.equal(thrown.status, 503);
assert.doesNotMatch(await thrown.text(), /private SQL/);
const original = Response.json({ revision: 2, personal: true });
assert.equal(await modRoute(async () => original)(request), original);
for (const route of ['mod', 'mod/webhook', 'mod/metastrikes', 'mod/punishments']) {
  const { GET } = await import(`../src/app/api/${route}/route.ts`);
  const response = await GET(new Request('http://localhost:3000/api/' + route));
  assert.equal(response.status, 401, route);
  assert.equal((await response.json()).code, 'UNAUTHORIZED', route);
}

const originalFetch = globalThis.fetch;
try {
  const item = { id: 'record', member_id: 'member', status: 'pending' };
  for (const [kind, key] of [['metastrikes', 'request_id'], ['punishments', 'punishment_id']]) {
    const calls = [];
    globalThis.fetch = async (url, init) => {
      calls.push([url, init.method, init.cache]);
      return Response.json({ item });
    };
    assert.deepEqual(await checkModRecord(kind, item), { item });
    assert.deepEqual(calls, [[`/api/mod/${kind}?${key}=record`, 'GET', 'no-store']]);
    for (const invalid of [null, { ...item, status: 'unknown' }, { ...item, id: 'other' }, { ...item, member_id: 'other' }]) {
      globalThis.fetch = async () => Response.json({ item: invalid });
      assert.equal((await checkModRecord(kind, item)).failure.recovery, 'retry');
    }
    globalThis.fetch = async () => Response.json({ success: false, item });
    assert.equal((await checkModRecord(kind, item)).failure.recovery, 'retry');
    for (const content of [null, '<html>Not found</html>', '{"error":"private detail"}']) {
      globalThis.fetch = async () => new Response(content, { status: 404 });
      const result = await checkModRecord(kind, item);
      assert.equal(result.failure.recovery, 'retry');
      assert.doesNotMatch(result.failure.message, /private detail|html/);
    }
    globalThis.fetch = async () => modRoute(async () => Response.json({ error: 'missing' }, { status: 404 }))(request);
    assert.deepEqual(await checkModRecord(kind, item), { missing: true });
    globalThis.fetch = async () => new Response(null, { status: 401 });
    assert.equal((await checkModRecord(kind, item)).denied, true);
    globalThis.fetch = async () => { throw new Error('private'); };
    assert.equal((await checkModRecord(kind, item)).failure.recovery, 'retry');
  }
} finally {
  globalThis.fetch = originalFetch;
}
console.log('Moderator response sanitization, consent, and read-only queue recovery passed.');

for (const path of ['members/punishments', 'members/strikes', 'members/strikes/metastrike/requests']) {
  const { GET } = await import(`../src/app/api/${path}/route.ts`);
  const res = await GET(new Request('http://localhost:3000/api/' + path));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'UNAUTHORIZED');
  assert.equal(res.headers.get('cache-control'), 'private, no-store');
}
for (const status of [400, 403, 409, 428]) {
  const response = staffWriteError({ code: 'PT' + status, message: 'private database details' });
  assert.equal(response.status, status);
  const data = await response.json();
  assert.equal(data.code, modIssue(status).code);
  assert.doesNotMatch(data.error, /private/);
}
const task = { id: 'task', member_id: 'member', status: 'assigned' };
const saved = { success: true, item: task, open_count: 1 };
assert.equal(matchesTaskResult(saved, task, 'edit'), true);
assert.equal(matchesTaskResult(saved, task, 'complete'), false);
assert.equal(matchesTaskResult({ ...saved, item: { ...task, member_id: 'other' } }, task, 'edit'), false);
assert.equal(matchesTaskResult({ ...saved, success: false }, task, 'edit'), false);
assert.equal(matchesTaskResult({ ...saved, open_count: -1 }, task, 'edit'), false);

const draft = { request_id: 'test-id', cycle_date: '2026-12-31', reason: 'travel', action: 'submit' };
const pending = { id: draft.request_id, cycle_date: draft.cycle_date, reason: draft.reason, status: 'pending' };
const quota = { month: '2026-12', used: 0, reserved: 1, remaining: 2 };
const windowData = { current_cycle: '2027-01-01', timezone: 'Europe/Athens', choices: [],
  submissions_open: true, items: [pending], quota };
try {
  const read = memberMetastrikesEndpoint + '?month=2026-12';
  const withdraw = { action: 'withdraw', request_id: draft.request_id };
  for (const invalid of [null, {}, { success: true }, { success: false, item: pending },
    { success: true, item: { ...pending, id: 'other' } },
    { success: true, item: { ...pending, cycle_date: '2027-01-01' } }]) {
    globalThis.fetch = async () => Response.json(invalid);
    await assert.rejects(fetchMetastrikes(memberMetastrikesEndpoint, { body: draft }),
      error => metastrikeFailure(error, true).recovery === 'checkStatus');
  }
  globalThis.fetch = async () => Response.json({ success: true, item: pending });
  await assert.rejects(fetchMetastrikes(memberMetastrikesEndpoint, { body: withdraw }),
    error => metastrikeFailure(error, true).recovery === 'checkStatus');
  globalThis.fetch = async () => Response.json({ success: true, item: { ...pending, status: 'declined' } });
  await assert.rejects(fetchMetastrikes(moderatorMetastrikesEndpoint, { body: { ...draft, action: 'approve' } }),
    error => metastrikeFailure(error, true).recovery === 'checkStatus');
  for (const [status, recovery] of [[401, 'signIn'], [409, 'refresh'], [428, 'signIn'], [503, 'checkStatus']]) {
    globalThis.fetch = async () => Response.json({ error: 'private' }, { status });
    await assert.rejects(fetchMetastrikes(memberMetastrikesEndpoint, { body: draft }),
      error => metastrikeFailure(error, true).recovery === recovery && !error.message.includes('private'));
  }
  globalThis.fetch = async () => Response.json({}, { status: 429, headers: { 'Retry-After': '87' } });
  await assert.rejects(fetchMetastrikes(moderatorMetastrikesEndpoint), /1m 27s/);
  for (const invalid of [{}, { ...windowData, items: [null] }, { ...windowData, quota: { ...quota, month: '2027-01' } }]) {
    globalThis.fetch = async () => Response.json(invalid);
    await assert.rejects(fetchMetastrikes(read), error => metastrikeFailure(error).recovery === 'retry');
  }
  globalThis.fetch = async (url, init) => {
    assert.equal(url, read);
    assert.equal(init.method ?? 'GET', 'GET');
    assert.equal(init.cache, 'no-store');
    return Response.json(windowData);
  };
  assert.deepEqual(await fetchMetastrikes(read), windowData);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('Member and moderator recovery checks passed.');
