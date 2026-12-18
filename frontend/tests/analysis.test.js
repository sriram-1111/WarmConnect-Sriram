import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend, summary, csv } from '../src/utils/analysis.js';
import fixture from '../src/mocks/fixtures.json' with { type: 'json' };
const base = fixture.requests[0];
const data = {
  ...fixture,
  requests: [
    { ...base, requestId: 'late', reviewedAt: '2026-01-14T00:00:00Z' },
    { ...base, requestId: 'early' },
    {
      ...base,
      urgency: 'LOW',
      requestId: 'oldest',
      reviewedAt: '2025-01-01T00:00:00Z',
    },
  ],
};
test('urgent first, approval age breaks ties and recommendations do not overpromise', () => {
  const before = structuredClone(data);
  const results = recommend(data);
  assert.deepEqual(
    results.map((x) => [x.request.requestId, x.quantity]),
    [
      ['early', 7],
      ['late', 3],
    ],
  );
  assert.deepEqual(recommend(data), results);
  assert.deepEqual(before, data);
  assert.match(results[1].reason, /partial/);
});
test('pending, unreceived, exhausted and mismatched suggestions are excluded', () => {
  for (const change of [
    { status: 'PENDING' },
    { remainingQuantity: 0 },
    { category: 'JACKET' },
  ])
    assert.equal(
      recommend({ ...data, requests: [{ ...base, ...change }] }).length,
      0,
    );
  assert.deepEqual(recommend({ ...data, donations: [] }), []);
});
test('stock and report use counts only and exclude user text', () => {
  assert.deepEqual(summary(data)[0], {
    category: 'BLANKET',
    received: 15,
    delivered: 5,
    available: 10,
    demand: 21,
    shortage: 11,
  });
  const report = csv({
    ...data,
    donations: [{ ...fixture.donations[0], itemName: '=private' }],
  });
  assert.doesNotMatch(report, /private|shelter|00000000|=/i);
  assert.equal(report.split('\r\n').length, 4);
});
