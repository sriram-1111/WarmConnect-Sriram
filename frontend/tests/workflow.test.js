import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profiles, createMock } from '../src/mocks/adapter.js';
const [donor, recipient, volunteer, admin] = profiles;
test('mock receipt to history including shortage, consent and retries', async () => {
  const api = createMock();
  const post = async (actor, path, body, method = 'POST') =>
    (await api(path, { method, body }, actor)).data;
  const list = async (path) => (await api(path, {}, admin)).data.items;
  const supply = { category: 'BLANKET', quantity: 4 };
  const d = await post(donor, '/donations', {
    ...supply,
    itemName: 'Wool',
    condition: 'GOOD',
    collectionLocation: 'Centre',
  });
  assert.equal(d.availableQuantity, 0);
  await post(admin, '/donations/' + d.donationId + '/receive');
  const form = {
    ...supply,
    urgency: 'HIGH',
    location: 'East',
    requestType: 'SELF',
  };
  await assert.rejects(
    post(volunteer, '/requests', {
      ...form,
      requestType: 'VOLUNTEER_ASSISTED',
    }),
    { status: 400 },
  );
  const r = await post(recipient, '/requests', form);
  await post(admin, '/requests/' + r.requestId + '/approve');
  const allocationId = crypto.randomUUID();
  const body = {
    allocationId,
    donationId: d.donationId,
    requestId: r.requestId,
    quantity: 4,
  };
  await assert.rejects(post(admin, '/allocations', { ...body, quantity: 5 }), {
    status: 409,
  });
  await post(admin, '/allocations', body);
  await assert.rejects(post(admin, '/allocations', body), { status: 409 });
  await post(admin, '/assignments', {
    allocationId,
    volunteerId: volunteer.userId,
  });
  const path = '/assignments/' + allocationId;
  for (const status of ['ACCEPTED', 'IN_TRANSIT', 'AWAITING_CONFIRMATION'])
    await post(volunteer, path + '/status', { status }, 'PATCH');
  const confirm = () =>
    post(admin, path + '/confirm', { confirmationMethod: 'IN_PERSON' });
  await confirm();
  await assert.rejects(confirm(), { status: 409 });
  assert.equal(
    (await list('/history')).filter((x) => x.allocationId === allocationId)
      .length,
    1,
  );
  assert.equal(
    (await list('/donations')).find((lot) => lot.donationId === d.donationId)
      .confirmedQuantity,
    4,
  );
  assert.equal((await list('/requests'))[0].status, 'COMPLETED');
});
test('a repeated submission key never creates a second request', async () => {
  const api = createMock(),
    options = {
      method: 'POST',
      key: crypto.randomUUID(),
      body: {
        requestType: 'SELF',
        category: 'JACKET',
        quantity: 3,
        urgency: 'LOW',
        location: 'Sample',
      },
    };
  await api('/requests', options, recipient);
  await assert.rejects(api('/requests', options, recipient), { status: 409 });
});
