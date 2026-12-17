import * as users from '../modules/users/index.js';
import * as donations from '../modules/donations/index.js';
import * as requests from '../modules/requests/index.js';
import * as inventory from '../modules/inventory/index.js';
import * as allocations from '../modules/allocations/index.js';
import * as assignments from '../modules/assignments/index.js';
import * as deliveries from '../modules/deliveries/index.js';
import * as history from '../modules/history/index.js';
export const actions = {
  ...users,
  ...donations,
  ...requests,
  ...inventory,
  ...allocations,
  ...assignments,
  ...deliveries,
  ...history,
};
