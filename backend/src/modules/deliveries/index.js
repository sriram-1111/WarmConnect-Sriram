import { now, commit, put, get, check } from '../../database/store.js';
import { confirmOnce } from './rules.js';
export async function confirm({ actor, id, body }) {
  const [j, a] = await Promise.all([
    get('assignments', id),
    get('allocations', id),
  ]);
  check(
    a.status === 'ALLOCATED' &&
      a.quantity === j.quantity &&
      a.requestId === j.requestId,
    'Delivery no longer confirmable',
  );
  const r = await get('requests', a.requestId);
  const [job, request] = confirmOnce(j, r),
    completedAt = now();
  const match = { requestId: r.requestId, quantity: j.quantity };
  return commit(
    put(
      'assignments',
      {
        ...job,
        ...body,
        updatedAt: completedAt,
        completedAt,
        confirmedBy: actor.userId,
      },
      { ...match, status: 'AWAITING_CONFIRMATION' },
    ),
    put(
      'allocations',
      { ...a, status: 'DELIVERED', deliveredAt: completedAt },
      { ...match, status: 'ALLOCATED' },
    ),
    put(
      'requests',
      { ...request, updatedAt: completedAt },
      {
        version: r.version,
        status: r.status,
        deliveredQuantity: r.deliveredQuantity,
      },
    ),
  );
}
