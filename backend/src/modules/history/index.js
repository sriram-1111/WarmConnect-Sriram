import { page, get } from '../../database/store.js';
export const history = ({ query }) =>
  page(
    'assignments',
    query,
    { status: 'DELIVERED' },
    async ({ allocationId, requestId, quantity, completedAt, volunteerId }) => {
      const { donationId } = await get('allocations', allocationId);
      const { category } = await get('donations', donationId);
      return {
        allocationId,
        requestId,
        quantity,
        completedAt,
        volunteerId,
        donationId,
        category,
      };
    },
  );
