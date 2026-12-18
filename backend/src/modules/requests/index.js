import { submissionId } from '../../utils/submission.js';
import {
  now,
  commit,
  page,
  put,
  scope,
  get,
  check,
} from '../../database/store.js';
import { fail } from '../../utils/http.js';
export const requests = ({ actor, query }) =>
  page('requests', query, scope(actor, 'submittedBy'));
export function submitRequest({ actor, body, key }) {
  const self = actor.role === 'RECIPIENT',
    createdAt = now();
  if (self !== (body.requestType === 'SELF'))
    fail(403, 'Request type not permitted');
  return commit(
    put('requests', {
      ...body,
      requestId: submissionId(actor.userId, key),
      submittedBy: actor.userId,
      ...(self ? { recipientId: actor.userId } : {}),
      status: 'PENDING',
      remainingQuantity: body.quantity,
      deliveredQuantity: 0,
      version: 1,
      createdAt,
      updatedAt: createdAt,
    }),
  );
}
const review =
  (status) =>
  async ({ actor, id, body }) => {
    const r = await get('requests', id),
      reviewedAt = now();
    check(r.status === 'PENDING', 'Already reviewed');
    return commit(
      put(
        'requests',
        {
          ...r,
          ...body,
          status,
          reviewedAt,
          reviewedBy: actor.userId,
          version: r.version + 1,
          updatedAt: reviewedAt,
        },
        { status: 'PENDING', version: r.version },
      ),
    );
  };
export const approve = review('APPROVED');
export const reject = review('REJECTED');
