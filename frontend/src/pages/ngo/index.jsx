import Dashboard from '../../layouts/Dashboard';
import { requests, jobs } from '../../utils/columns';
export default function NGO() {
  return (
    <Dashboard
      title="NGO overview"
      tabs={{
        Requests: requests,
        Inventory: [
          '/inventory',
          { itemName: 'Lot', availableQuantity: 'Available' },
        ],
        Assignments: jobs,
        History: [
          '/history',
          {
            category: 'Category',
            quantity: 'Delivered',
            completedAt: 'Confirmed',
          },
        ],
      }}
    />
  );
}
