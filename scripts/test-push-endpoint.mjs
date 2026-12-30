import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import https from 'node:https';
import { mock } from 'node:test';
import url from 'node:url';
import { generateVAPIDKeys } from 'web-push';

const vapid = generateVAPIDKeys();
process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY = vapid.publicKey;
process.env.VAPID_PRIVATE_KEY = vapid.privateKey;
process.env.VAPID_SUBJECT = 'mailto:test@example.org';
const { sendPushNotification } = await import('../src/lib/pushServer.ts');

// Exercise real signing and request construction. Only the network is simulated.
const endpoint = 'https://push.example.org:8443/send/a%2Fb?token=x%2By';
const legacyParse = mock.method(url, 'parse');
const request = mock.method(https, 'request', (_options, respond) => {
  const req = new EventEmitter();
  req.write = () => true;
  req.end = () => {
    const res = Object.assign(new EventEmitter(), { statusCode: 201, headers: {} });
    respond(res);
    res.emit('end');
  };
  return req;
});

try {
  const result = await sendPushNotification({
    endpoint,
    keys: { p256dh: generateVAPIDKeys().publicKey, auth: randomBytes(16).toString('base64url') },
  }, { title: 'Test', body: 'Offline push' }, 90);
  assert.deepEqual(result, { success: true, statusCode: 201 });
  assert.equal(request.mock.callCount(), 1);
  const [options] = request.mock.calls[0].arguments;
  assert.equal(options.hostname, 'push.example.org');
  assert.equal(options.port, '8443');
  assert.equal(options.path, '/send/a%2Fb?token=x%2By');
  assert.equal(options.headers.TTL, 90);
  assert.match(options.headers.Authorization, /^vapid t=/);
  assert.equal(legacyParse.mock.calls.some(call => call.arguments[0] === endpoint), false,
    'The push endpoint must not be passed to deprecated url.parse()');
} finally {
  mock.restoreAll();
}
