import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CreateTableCommand,
  DeleteTableCommand,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import fixtures from '../../frontend/src/mocks/fixtures.json' with { type: 'json' };
test(
  'Lambda + DynamoDB Local: conditional stock, roles, pagination and delivery',
  { skip: process.env.DYNAMO_LOCAL !== '1' },
  async (t) => {
    const endpoint = 'http://127.0.0.1:8027';
    Object.assign(process.env, {
      AWS_ENDPOINT_URL_DYNAMODB: endpoint,
      AWS_REGION: 'ap-south-1',
      AWS_ACCESS_KEY_ID: 'local',
      AWS_SECRET_ACCESS_KEY: 'local',
      AWS_IGNORE_CONFIGURED_ENDPOINT_URLS: 'false',
    });
    delete process.env.AWS_PROFILE;
    const client = new DynamoDBClient({ endpoint });
    const { handler } = await import('../src/handler.js');
    const { db, table } = await import('../src/database/index.js');
    const uuid = () => crypto.randomUUID();
    for (const [name, k] of Object.entries({
      profiles: 'userId',
      donations: 'donationId',
      requests: 'requestId',
      allocations: 'allocationId',
      assignments: 'allocationId',
    })) {
      const TableName = 'solo-' + name + '-' + uuid();
      process.env[name.toUpperCase() + '_TABLE'] = TableName;
      await client.send(
        new CreateTableCommand({
          TableName,
          BillingMode: 'PAY_PER_REQUEST',
          AttributeDefinitions: [{ AttributeName: k, AttributeType: 'S' }],
          KeySchema: [{ AttributeName: k, KeyType: 'HASH' }],
        }),
      );
      t.after(() => client.send(new DeleteTableCommand({ TableName })));
    }
    const [donor, recipient, vol, admin] = fixtures.profiles;
    const second = { ...admin, userId: uuid() },
      other = { ...vol, userId: uuid() },
      otherDonor = { ...donor, userId: uuid() };
    for (const Item of [recipient, vol, admin, second, other, otherDonor])
      await db.send(new PutCommand({ TableName: table('profiles'), Item }));
    async function call(
      actor,
      path,
      body,
      expected = 200,
      method = body === undefined ? 'GET' : 'POST',
      queryStringParameters,
      headers,
    ) {
      const res = await handler({
        requestContext: {
          http: { method },
          authorizer: {
            jwt: { claims: { token_use: 'access', sub: actor.userId } },
          },
        },
        rawPath: path,
        headers,
        body: JSON.stringify(body),
        queryStringParameters,
      });
      if (expected)
        assert.equal(res.statusCode, expected, path + ' ' + res.body);
      return { code: res.statusCode, ...JSON.parse(res.body).data };
    }
    await call(donor, '/me/onboard', { name: 'Demo', role: 'NGO_ADMIN' }, 400);
    await call(donor, '/me/onboard', { name: 'Demo', role: 'DONOR' }, 201);
    assert.equal((await call(donor, '/me')).role, 'DONOR');
    const headers = { 'idempotency-key': uuid() };
    const lot = await call(
      donor,
      '/donations',
      {
        category: 'BLANKET',
        itemName: 'Wool',
        condition: 'GOOD',
        collectionLocation: 'Depot',
        quantity: 10,
      },
      201,
      'POST',
      undefined,
      headers,
    );
    await call(
      donor,
      '/donations',
      {
        category: 'BLANKET',
        itemName: 'Wool',
        condition: 'GOOD',
        collectionLocation: 'Depot',
        quantity: 10,
      },
      409,
      'POST',
      undefined,
      headers,
    );
    assert.equal((await call(donor, '/donations')).items.length, 1);
    assert.equal((await call(admin, '/inventory')).items.length, 0);
    assert.equal((await call(otherDonor, '/donations')).items.length, 0);
    const receipt = '/donations/' + lot.donationId + '/receive';
    await call(donor, receipt, undefined, 403, 'POST');
    await call(admin, receipt, undefined, 200, 'POST');
    await call(admin, receipt, undefined, 409, 'POST');
    const form = {
      category: 'BLANKET',
      quantity: 7,
      location: 'South',
      urgency: 'HIGH',
      requestType: 'SELF',
    };
    const assisted = {
      ...form,
      requestType: 'VOLUNTEER_ASSISTED',
      beneficiaryReference: 'A8',
    };
    await call(vol, '/requests', assisted, 400);
    const extra = await call(
      vol,
      '/requests',
      { ...assisted, beneficiaryConsent: true },
      201,
    );
    await call(admin, '/requests/' + extra.requestId + '/reject', {
      rejectionReason: 'Duplicate',
    });
    const requests = [];
    for (let i = 0; i < 2; i++) {
      const { requestId } = await call(recipient, '/requests', form, 201);
      await call(
        admin,
        '/requests/' + requestId + '/approve',
        undefined,
        200,
        'POST',
      );
      requests.push({
        requestId,
        donationId: lot.donationId,
        allocationId: uuid(),
        quantity: 7,
      });
    }
    const first = await call(admin, '/requests', undefined, 200, 'GET', {
      limit: '1',
    });
    assert.ok(first.nextCursor);
    await call(admin, '/requests', undefined, 200, 'GET', {
      cursor: first.nextCursor,
    });
    await call(admin, '/requests', undefined, 400, 'GET', { cursor: 'bad' });
    const race = await Promise.all(
      requests.map((body, i) =>
        call(i ? second : admin, '/allocations', body, 0),
      ),
    );
    assert.deepEqual(race.map((r) => r.code).sort(), [201, 409]);
    console.log(
      'Verified race: 10 available, two simultaneous reservations for 7. HTTP',
      race.map((r) => r.code).join(' and '),
    );
    const win = race.findIndex((r) => r.code === 201);
    const { allocationId, requestId } = requests[win];
    const partial = { ...requests[1 - win], quantity: 1 };
    await call(admin, '/allocations', { ...partial, quantity: 4 }, 409);
    assert.equal(
      (await call(admin, '/inventory')).items[0].availableQuantity,
      3,
    );
    console.log('Verified remaining inventory: 3 blankets');
    await call(admin, '/allocations', partial, 201);
    await call(admin, '/allocations', partial, 409);
    assert.equal(
      (await call(admin, '/inventory')).items[0].availableQuantity,
      2,
    );
    assert.equal((await call(admin, '/allocations')).items.length, 2);
    assert.equal((await call(admin, '/volunteers')).items.length, 2);
    const assignment = { allocationId, volunteerId: vol.userId };
    await call(admin, '/assignments', assignment, 201);
    await call(admin, '/assignments', assignment, 409);
    assert.equal(
      (await call(vol, '/assignments')).items[0].deliveryLocation,
      'South',
    );
    assert.equal((await call(other, '/assignments')).items.length, 0);
    const path = '/assignments/' + allocationId;
    await call(other, path + '/status', { status: 'ACCEPTED' }, 403, 'PATCH');
    await call(vol, path + '/status', { status: 'IN_TRANSIT' }, 409, 'PATCH');
    for (const status of ['ACCEPTED', 'IN_TRANSIT', 'AWAITING_CONFIRMATION'])
      await call(vol, path + '/status', { status }, 200, 'PATCH');
    const confirm = (actor) =>
      call(actor, path + '/confirm', { confirmationMethod: 'IN_PERSON' }, 0);
    assert.deepEqual(
      (await Promise.all([confirm(admin), confirm(second)]))
        .map((x) => x.code)
        .sort(),
      [200, 409],
    );
    assert.equal((await confirm(admin)).code, 409);
    assert.equal((await call(admin, '/history')).items.length, 1);
    assert.equal(
      (await call(donor, '/donations')).items[0].confirmedQuantity,
      7,
    );
    assert.equal((await call(otherDonor, '/donations')).items.length, 0);
    const saved = (await call(recipient, '/requests')).items;
    assert.equal(
      saved.find((r) => r.requestId === requestId).deliveredQuantity,
      7,
    );
    assert.equal(
      saved.find((r) => r.requestId === requestId).status,
      'COMPLETED',
    );
    assert.equal(
      saved.find((r) => r.requestId !== requestId).status,
      'PARTIALLY_ALLOCATED',
    );
  },
);
