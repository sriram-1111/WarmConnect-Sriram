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
export const donations = ({ actor, query }) =>
  page('donations', query, scope(actor, 'donorId'));
export function donate({ actor, body, key }) {
  const createdAt = now();
  return commit(
    put('donations', {
      ...body,
      donationId: submissionId(actor.userId, key),
      donorId: actor.userId,
      status: 'SUBMITTED',
      version: 1,
      availableQuantity: 0,
      confirmedQuantity: 0,
      createdAt,
      updatedAt: createdAt,
    }),
  );
}
export async function receive({ actor, id }) {
  const d = await get('donations', id),
    receivedAt = now();
  check(d.status === 'SUBMITTED', 'Donation already received');
  return commit(
    put(
      'donations',
      {
        ...d,
        status: 'AVAILABLE',
        availableQuantity: d.quantity,
        receivedAt,
        receivedBy: actor.userId,
        updatedAt: receivedAt,
        version: d.version + 1,
      },
      { status: 'SUBMITTED', version: d.version },
    ),
  );
}
