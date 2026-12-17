import Dashboard from '../../layouts/Dashboard';
export default function Donor() {
  return (
    <Dashboard
      title="My donations"
      tabs={{ donations: 'Donation history' }}
      create="New donation"
    />
  );
}
