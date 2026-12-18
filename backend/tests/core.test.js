import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../src/handler.js';
import { advance, confirmOnce } from '../src/modules/deliveries/rules.js';
import { reserve } from '../src/modules/allocations/rules.js';
import fixtures from '../../frontend/src/mocks/fixtures.json' with { type: 'json' };
const donor = fixtures.profiles[0];
const run = createHandler(async () => donor);
function call(rawPath, method = 'GET', body, auth = true) {
  return run({
    rawPath,
    body,
    requestContext: {
      http: { method },
      authorizer: auth
        ? {
            jwt: {
              claims: {
                sub: donor.userId,
                token_use: 'access',
                role: 'NGO_ADMIN',
              },
            },
          }
        : null,
    },
  });
}
test('public health envelope', async () =>
  assert.deepEqual(
    JSON.parse((await call('/health', 'GET', undefined, false)).body),
    { data: { status: 'ok' } },
  ));
test('invalid JSON', async () =>
  assert.equal((await call('/donations', 'POST', '{')).statusCode, 400));
test('authentication required', async () =>
  assert.equal((await call('/me', 'GET', undefined, false)).statusCode, 401));
test('profile overrides role claim', async () =>
  assert.equal((await call('/inventory')).statusCode, 403));
test('unknown route has honest error envelope', async () =>
  assert.equal(
    JSON.parse((await call('/unknown')).body).error.code,
    'NOT_FOUND',
  ));
test('legal and illegal progress', () => {
  assert.equal(advance('ASSIGNED', 'ACCEPTED'), 'ACCEPTED');
  assert.throws(() => advance('ASSIGNED', 'DELIVERED'), { status: 409 });
});
const d = fixtures.donations[0],
  r = fixtures.requests[0];
test('allocation constraints', () => {
  for (const n of [0, -1, 1.2, 8, 11]) assert.throws(() => reserve(d, r, n));
  for (const change of [
    { category: 'JACKET' },
    { receivedAt: null },
    { availableQuantity: 0 },
  ])
    assert.throws(() => reserve({ ...d, ...change }, r, 1));
  assert.throws(() => reserve(d, { ...r, status: 'PENDING' }, 1));
});
test('in-memory conditional commit double rejects competing reservations and retries', async () => {
  const ids = new Set();
  let lot = d;
  async function attempt(id, request) {
    const snapshot = lot;
    const [next] = reserve(snapshot, request, 7);
    await Promise.resolve();
    if (lot.version !== snapshot.version || ids.has(id)) return 409;
    ids.add(id);
    lot = next;
    return 201;
  }
  assert.deepEqual(
    await Promise.all([
      attempt('a', r),
      attempt('b', { ...r, requestId: 'other' }),
    ]),
    [201, 409],
  );
  assert.equal(lot.availableQuantity, 3);
  lot = d;
  assert.equal(await attempt('a', r), 409);
  assert.equal(lot.availableQuantity, 10);
});
test('confirmation cannot count twice', () => {
  const [job, done] = confirmOnce(
    { requestId: r.requestId, status: 'AWAITING_CONFIRMATION', quantity: 7 },
    { ...r, remainingQuantity: 0 },
  );
  assert.equal(done.status, 'COMPLETED');
  assert.equal(done.deliveredQuantity, 12);
  assert.throws(() => confirmOnce(job, done), { status: 409 });
});

import { submissionId } from '../src/utils/submission.js';
import { requireOwner } from '../src/middleware/auth.js';
test('retry IDs are actor-scoped and invalid keys cannot be stored', () => {
  const key = crypto.randomUUID();
  assert.equal(
    submissionId('one', key),
    submissionId('one', key.toUpperCase()),
  );
  assert.notEqual(submissionId('one', key), submissionId('two', key));
  assert.throws(() => submissionId('one', 'bad'), { status: 400 });
});
test('ownership and disabled profiles are enforced', async () => {
  assert.throws(() => requireOwner(donor, 'other'), { status: 403 });
  const disabled = createHandler(async () => ({
    ...donor,
    accountStatus: 'DISABLED',
  }));
  const result = await disabled({
    rawPath: '/me',
    requestContext: {
      http: { method: 'GET' },
      authorizer: {
        jwt: { claims: { sub: donor.userId, token_use: 'access' } },
      },
    },
  });
  assert.equal(result.statusCode, 403);
  assert.equal(result.headers['cache-control'], 'no-store');
});
