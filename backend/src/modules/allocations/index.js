import { now, commit, page, put, get } from '../../database/store.js';
import { reserve } from './rules.js';
export const allocations = ({ query }) => page('allocations', query);
export async function allocate({ body, actor }) {
  const [d, r] = await Promise.all([
    get('donations', body.donationId),
    get('requests', body.requestId),
  ]);
  const [lot, demand] = reserve(d, r, body.quantity);
  const updatedAt = now();
  return commit(
    put('allocations', {
      ...body,
      status: 'ALLOCATED',
      allocatedBy: actor.userId,
      allocatedAt: updatedAt,
    }),
    put(
      'donations',
      { ...lot, updatedAt },
      {
        version: d.version,
        status: d.status,
        availableQuantity: d.availableQuantity,
        receivedAt: d.receivedAt,
        category: d.category,
      },
    ),
    put(
      'requests',
      { ...demand, updatedAt },
      {
        version: r.version,
        status: r.status,
        remainingQuantity: r.remainingQuantity,
        category: r.category,
      },
    ),
  );
}
