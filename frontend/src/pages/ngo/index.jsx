import Dashboard from '../../layouts/Dashboard';
export default function Ngo() {
  return (
    <Dashboard
      title="Relief operations"
      tabs={{
        donations: 'Donations',
        inventory: 'Inventory',
        requests: 'Requests',
        allocations: 'Allocations',
        assignments: 'Deliveries',
        history: 'History',
      }}
      create=""
    />
  );
}
