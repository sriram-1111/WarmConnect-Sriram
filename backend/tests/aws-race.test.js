import test from 'node:test';
import assert from 'node:assert/strict';

// Opt-in: writes synthetic data to an isolated development stack only.
test(
  'AWS: concurrent administrators reserve seven each from ten',
  {
    skip:
      process.env.RUN_SOLO_AWS_TEST !== 'yes' &&
      'Requires authorized independent AWS test stack',
  },
  async () => {
    const base = process.env.SOLO_TEST_API;
    assert.match(
      base,
      /^https:\/\/[a-z0-9]+\.execute-api\.[a-z0-9-]+\.amazonaws\.com$/,
    );
    const [donor, recipient, admin, second] = [
      'DONOR',
      'RECIPIENT',
      'ADMIN',
      'SECOND_ADMIN',
    ].map((key) => {
      const token = process.env['SOLO_TEST_' + key];
      if (!token) throw Error('Missing test identity ' + key);
      return async (path, body, expected = 200, method = 'POST') => {
        const response = await fetch(base + path, {
          method,
          redirect: 'error',
          headers: {
            Authorization: 'Bearer ' + token,
            'content-type': 'application/json',
          },
          body: JSON.stringify(body),
        });
        if (!expected) return response.status;
        assert.equal(response.status, expected, path);
        return (await response.json()).data;
      };
    });
    const who = async (fn) => fn('/me', undefined, 200, 'GET');
    const profiles = await Promise.all(
      [donor, recipient, admin, second].map(who),
    );
    assert.deepEqual(
      profiles.map((x) => x.role),
      ['DONOR', 'RECIPIENT', 'NGO_ADMIN', 'NGO_ADMIN'],
    );
    assert.notEqual(profiles[2].userId, profiles[3].userId);
    const category = 'BLANKET';
    const { donationId } = await donor(
      '/donations',
      {
        category,
        itemName: 'Synthetic race check',
        quantity: 10,
        condition: 'NEW',
        collectionLocation: 'Demo depot',
      },
      201,
    );
    await admin('/donations/' + donationId + '/receive');
    const bodies = [];
    for (let i = 0; i < 2; i++) {
      const { requestId } = await recipient(
        '/requests',
        {
          category,
          requestType: 'SELF',
          location: 'Test shelter ' + i,
          urgency: 'LOW',
          quantity: 7,
        },
        201,
      );
      await admin('/requests/' + requestId + '/approve');
      bodies.push({
        donationId,
        requestId,
        quantity: 7,
        allocationId: crypto.randomUUID(),
      });
    }
    const results = await Promise.all(
      [admin, second].map((fn, i) => fn('/allocations', bodies[i], 0)),
    );
    assert.deepEqual(results.sort(), [201, 409]);
    async function all(path) {
      let cursor,
        items = [];
      do {
        const page = await admin(
          path + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''),
          undefined,
          200,
          'GET',
        );
        items = items.concat(page.items);
        cursor = page.nextCursor;
      } while (cursor);
      return items;
    }
    assert.equal(
      (await all('/donations')).find((d) => d.donationId === donationId)
        .availableQuantity,
      3,
    );
    assert.equal(
      (await all('/allocations')).filter((a) => a.donationId === donationId)
        .length,
      1,
    );
    assert.deepEqual(
      (await all('/requests'))
        .filter((r) => bodies.some((b) => r.requestId === b.requestId))
        .map((r) => r.remainingQuantity)
        .sort(),
      [0, 7],
    );
  },
);
