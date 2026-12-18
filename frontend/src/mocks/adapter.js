import Ajv from 'ajv';
import formats from 'ajv-formats';
import fixtures from './fixtures.json' with { type: 'json' };
import routes from './routes.json' with { type: 'json' };
const validation = formats(new Ajv());
const validId = validation.compile({ type: 'string', format: 'uuid' });
export const profiles = fixtures.profiles;
export function createMock(storage) {
  const data =
    JSON.parse(storage?.getItem('demo-v1') ?? 'null') ??
    structuredClone(fixtures);
  const {
    donations,
    requests,
    assignments,
    allocations,
    history,
    volunteers = fixtures.volunteers,
  } = data;
  const fail = (status, message) => {
    throw Object.assign(Error(message), {
      status,
      error: {
        message,
        code: {
          400: 'INVALID_INPUT',
          401: 'UNAUTHENTICATED',
          403: 'FORBIDDEN',
          404: 'NOT_FOUND',
          409: 'CONFLICT',
        }[status],
      },
    });
  };
  const check = (ok, message = 'Invalid state') => {
    if (!ok) fail(409, message);
  };
  const find = (rows, key, id) =>
    rows.find((item) => item[key] === id) || fail(404, 'Record missing');
  return async (path, { method = 'GET', body, key } = {}, actor) => {
    const { pathname, searchParams: q } = new URL(path, 'http://mock');
    const route = routes.find(
      (r) =>
        r.method === method &&
        new RegExp('^' + r.path.replace('{id}', '[^/]+') + '$').test(pathname),
    );
    if (!route) fail(404, 'Unknown route');
    const id = pathname.split('/')[2],
      now = new Date().toISOString();
    if (
      (route.schema
        ? !validation.validate(route.schema, body)
        : body !== undefined) ||
      (route.path.includes('{id}') && !validId(id))
    )
      fail(400, 'Invalid input');
    if (route.name === 'health') return { data: { status: 'ok' } };
    if (!actor) fail(401, 'Sign in first');
    if (route.name === 'onboard') {
      check(!actor.role, 'Profile already exists');
      Object.assign(actor, body, {
        accountStatus: 'ACTIVE',
        createdAt: now,
        updatedAt: now,
      });
      return { data: actor };
    }
    const { role, userId } = actor;
    if (!route.roles.includes(role) || actor.accountStatus !== 'ACTIVE')
      fail(403, 'Access denied');
    const admin = role === 'NGO_ADMIN';
    const own = (rows, key) =>
      rows.filter((row) => admin || row[key] === userId);
    if (route.list) {
      const rows = {
        donations: own(donations, 'donorId'),
        requests: own(requests, 'submittedBy'),
        assignments: own(assignments, 'volunteerId').map((j) => {
          if (j.status === 'DELIVERED') return j;
          const a = find(allocations, 'allocationId', j.allocationId);
          const d = find(donations, 'donationId', a.donationId);
          return {
            ...j,
            category: d.category,
            collectionLocation: d.collectionLocation,
            deliveryLocation: find(requests, 'requestId', j.requestId).location,
          };
        }),
        allocations,
        volunteers,
        history,
        inventory: donations
          .filter((d) => d.availableQuantity > 0)
          .map(({ donationId, itemName, category, availableQuantity }) => ({
            donationId,
            itemName,
            category,
            availableQuantity,
          })),
      }[route.name];
      const start = Number(q.get('cursor') ?? 0),
        limit = Number(q.get('limit') ?? 20);
      if (
        !Number.isSafeInteger(start) ||
        start < 0 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 50
      )
        fail(400, 'Invalid page');
      return {
        data: structuredClone({
          items: rows.slice(start, start + limit),
          ...(start + limit < rows.length
            ? { nextCursor: String(start + limit) }
            : {}),
        }),
      };
    }
    const init = { ...body, createdAt: now, updatedAt: now, version: 1 };
    function update(row, values) {
      return Object.assign(row, values, {
        updatedAt: now,
        version: row.version + 1,
      });
    }
    function add(rows, row) {
      rows.unshift(row);
      return row;
    }
    function execute() {
      switch (route.name) {
        case 'me':
          return actor;
        case 'donate':
          return add(donations, {
            ...init,
            donationId: crypto.randomUUID(),
            donorId: userId,
            status: 'SUBMITTED',
            availableQuantity: 0,
            confirmedQuantity: 0,
          });
        case 'submitRequest': {
          const self = role === 'RECIPIENT';
          if (self !== (body.requestType === 'SELF'))
            fail(403, 'Wrong request type');
          return add(requests, {
            ...init,
            requestId: crypto.randomUUID(),
            ...(self ? { recipientId: userId } : {}),
            submittedBy: userId,
            status: 'PENDING',
            remainingQuantity: body.quantity,
            deliveredQuantity: 0,
          });
        }
        case 'receive': {
          const d = find(donations, 'donationId', id);
          check(d.status === 'SUBMITTED');
          return update(d, {
            status: 'AVAILABLE',
            availableQuantity: d.quantity,
            receivedBy: userId,
            receivedAt: now,
          });
        }
        case 'approve':
        case 'reject': {
          const r = find(requests, 'requestId', id);
          check(r.status === 'PENDING');
          return update(r, {
            ...body,
            status: body ? 'REJECTED' : 'APPROVED',
            reviewedBy: userId,
            reviewedAt: now,
          });
        }
        case 'allocate': {
          const d = find(donations, 'donationId', body.donationId),
            r = find(requests, 'requestId', body.requestId);
          check(!allocations.some((a) => a.allocationId === body.allocationId));
          check(
            d.receivedAt &&
              d.category === r.category &&
              ['APPROVED', 'PARTIALLY_ALLOCATED'].includes(r.status),
          );
          check(
            d.availableQuantity >= body.quantity &&
              r.remainingQuantity >= body.quantity,
            'Insufficient stock or remaining demand',
          );
          for (const [row, key] of [
            [d, 'availableQuantity'],
            [r, 'remainingQuantity'],
          ]) {
            const left = row[key] - body.quantity;
            update(row, {
              [key]: left,
              status: left ? 'PARTIALLY_ALLOCATED' : 'FULLY_ALLOCATED',
            });
          }
          return add(allocations, {
            ...body,
            status: 'ALLOCATED',
            allocatedBy: userId,
            allocatedAt: now,
          });
        }
        case 'assign': {
          const a = find(allocations, 'allocationId', body.allocationId);
          find(volunteers, 'userId', body.volunteerId);
          check(
            a.status === 'ALLOCATED' &&
              !assignments.some((j) => j.allocationId === a.allocationId),
          );
          return add(assignments, {
            ...body,
            quantity: a.quantity,
            requestId: a.requestId,
            status: 'ASSIGNED',
            assignedBy: userId,
            assignedAt: now,
            updatedAt: now,
          });
        }
        case 'advance': {
          const j = find(assignments, 'allocationId', id);
          if (j.volunteerId !== userId) fail(403, 'Wrong volunteer');
          check(
            {
              ASSIGNED: 'ACCEPTED',
              ACCEPTED: 'IN_TRANSIT',
              IN_TRANSIT: 'AWAITING_CONFIRMATION',
            }[j.status] === body.status,
          );
          return Object.assign(j, body, {
            updatedAt: now,
            ...(body.status === 'ACCEPTED' ? { acceptedAt: now } : {}),
          });
        }
        case 'confirm': {
          const j = find(assignments, 'allocationId', id),
            a = find(allocations, 'allocationId', id),
            r = find(requests, 'requestId', j.requestId);
          check(
            j.status === 'AWAITING_CONFIRMATION' && a.status === 'ALLOCATED',
          );
          const d = find(donations, 'donationId', a.donationId);
          update(d, {
            confirmedQuantity: (d.confirmedQuantity ?? 0) + j.quantity,
          });
          const deliveredQuantity = r.deliveredQuantity + j.quantity;
          update(r, {
            deliveredQuantity,
            status: deliveredQuantity === r.quantity ? 'COMPLETED' : r.status,
          });
          Object.assign(a, { status: 'DELIVERED', deliveredAt: now });
          add(history, {
            allocationId: id,
            donationId: a.donationId,
            requestId: r.requestId,
            quantity: j.quantity,
            category: r.category,
            volunteerId: j.volunteerId,
            completedAt: now,
          });
          return Object.assign(j, body, {
            status: 'DELIVERED',
            confirmedBy: userId,
            updatedAt: now,
            completedAt: now,
          });
        }
        default:
          fail(404, 'Unknown operation');
      }
    }
    const once =
      key !== undefined && ['donate', 'submitRequest'].includes(route.name);
    if (once && !validId(key)) fail(400, 'Idempotency-Key must be a UUID');
    const op = once ? [userId, route.name, key.toLowerCase()].join('|') : null;
    if (once && data.keys?.includes(op)) fail(409, 'Already submitted');
    const result = structuredClone(execute());
    if (once) (data.keys ??= []).push(op);
    storage?.setItem('demo-v1', JSON.stringify(data));
    return { data: result };
  };
}
