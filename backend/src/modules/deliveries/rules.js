import { fail } from '../../utils/http.js';
export function advance(status, next) {
  const steps = {
    ASSIGNED: 'ACCEPTED',
    ACCEPTED: 'IN_TRANSIT',
    IN_TRANSIT: 'AWAITING_CONFIRMATION',
    AWAITING_CONFIRMATION: 'DELIVERED',
  };
  if (!next || steps[status] !== next) fail(409, 'Invalid transition');
  return next;
}
export function confirmOnce(job, request) {
  const status = advance(job.status, 'DELIVERED');
  const deliveredQuantity = request.deliveredQuantity + job.quantity;
  if (
    job.requestId !== request.requestId ||
    deliveredQuantity > request.quantity - request.remainingQuantity
  )
    fail(409, 'Invalid delivery');
  return [
    { ...job, status },
    {
      ...request,
      deliveredQuantity,
      version: request.version + 1,
      status:
        deliveredQuantity === request.quantity ? 'COMPLETED' : request.status,
    },
  ];
}
