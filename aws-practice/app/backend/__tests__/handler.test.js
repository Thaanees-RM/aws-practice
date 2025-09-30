import test from 'node:test';
import assert from 'node:assert/strict';
import { handler } from '../index.js';

test('returns 200 for /hello', async () => {
  const res = await handler({ requestContext: { http: { path: '/hello' }, requestId: 'local-test' } });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.ok(body.message);
});
