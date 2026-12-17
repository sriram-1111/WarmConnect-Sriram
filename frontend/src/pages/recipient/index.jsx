import Dashboard from '../../layouts/Dashboard';
export default function Recipient() {
  return (
    <Dashboard
      title="My requests"
      tabs={{ requests: 'Request history' }}
      create="New request"
    />
  );
}
