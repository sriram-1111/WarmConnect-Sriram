import test from 'node:test';
import assert from 'node:assert/strict';

// Opt-in only. The operator supplies a private local harness after deployment approval.
// seed() creates an isolated received lot and two approved requests and returns
// two authenticated admin clients plus a strongly consistent snapshot reader.
test(
  'AWS: concurrent admins reserve seven each from ten',
  {
    skip:
      !process.env.WARMCONNECT_RACE_HARNESS &&
      'Requires authorized AWS test fixture harness',
  },
  async () => {
    const { seed } = await import(process.env.WARMCONNECT_RACE_HARNESS);
    const { admins, donationId, requestIds, read, cleanup } = await seed({
      stock: 10,
      demands: [7, 7],
      category: 'BLANKET',
    });
    try {
      const results = await Promise.all(
        admins.map((admin, i) =>
          admin.post('/allocations', {
            allocationId: crypto.randomUUID(),
            donationId,
            requestId: requestIds[i],
            quantity: 7,
          }),
        ),
      );
      assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
      const state = await read();
      assert.equal(state.availableQuantity, 3);
      assert.equal(state.allocations.length, 1);
      assert.deepEqual(
        state.requests.map((r) => r.remainingQuantity).sort(),
        [0, 7],
      );
    } finally {
      await cleanup();
    }
  },
);
