import {
  now,
  commit,
  page,
  put,
  get,
  guard,
  scope,
  check,
} from '../../database/store.js';
import { advance as transition } from '../deliveries/rules.js';
import { requireOwner } from '../../middleware/auth.js';
export const assignments = ({ actor, query }) =>
  page('assignments', query, scope(actor, 'volunteerId'), async (job) => {
    if (job.status === 'DELIVERED') return job;
    const a = await get('allocations', job.allocationId);
    const [d, r] = await Promise.all([
      get('donations', a.donationId),
      get('requests', job.requestId),
    ]);
    return {
      ...job,
      category: d.category,
      collectionLocation: d.collectionLocation,
      deliveryLocation: r.location,
    };
  });
export async function assign({ actor, body }) {
  const { allocationId, volunteerId } = body;
  const [a, v] = await Promise.all([
    get('allocations', allocationId),
    get('profiles', volunteerId),
  ]);
  check(
    v.role === 'VOLUNTEER' &&
      v.accountStatus === 'ACTIVE' &&
      a.status === 'ALLOCATED',
    'Volunteer or allocation unavailable',
  );
  const assignedAt = now();
  return commit(
    put('assignments', {
      ...body,
      quantity: a.quantity,
      requestId: a.requestId,
      status: 'ASSIGNED',
      assignedBy: actor.userId,
      assignedAt,
      updatedAt: assignedAt,
    }),
    guard('profiles', volunteerId, {
      role: 'VOLUNTEER',
      accountStatus: 'ACTIVE',
    }),
    guard('allocations', allocationId, { status: 'ALLOCATED' }),
  );
}
export async function advance({ actor, id, body }) {
  const job = await get('assignments', id);
  requireOwner(actor, job.volunteerId);
  const status = transition(job.status, body.status),
    updatedAt = now();
  return commit(
    put(
      'assignments',
      {
        ...job,
        status,
        updatedAt,
        ...(status === 'ACCEPTED' ? { acceptedAt: updatedAt } : {}),
      },
      { status: job.status, volunteerId: actor.userId },
    ),
  );
}
