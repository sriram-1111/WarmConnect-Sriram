import { page } from '../../database/store.js';
export const inventory = ({ query }) =>
  page(
    'donations',
    query,
    {},
    ({ donationId, category, itemName, availableQuantity, receivedAt }) =>
      receivedAt &&
      availableQuantity > 0 && {
        donationId,
        category,
        itemName,
        availableQuantity,
      },
  );
