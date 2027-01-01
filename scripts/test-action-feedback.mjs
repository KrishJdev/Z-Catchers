import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { memberResponse } from '../src/lib/memberResponse.ts';
import { memberWriteError, responseError, errorStatus } from '../src/lib/errors.ts';
import { apiError, errorFeedback } from '../src/lib/errorMessages.ts';
import { ActionFeedback } from '../src/components/ActionFeedback.tsx';

const render = (feedback, props = {}) => renderToStaticMarkup(React.createElement(ActionFeedback, { feedback, ...props }));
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
assert.equal(memberWriteError(limited, await limited.json()).retryAfterSeconds, 15);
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
