import Dashboard from '../../layouts/Dashboard';
export default function Donor() {
  return (
    <Dashboard
      title="Donor dashboard"
      tabs={{
        'My donations': [
          '/donations',
          { itemName: 'Item', quantity: 'Quantity', status: 'Status' },
        ],
      }}
    />
  );
}
