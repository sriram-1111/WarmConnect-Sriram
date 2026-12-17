import Dashboard from '../../layouts/Dashboard';
export default function Volunteer() {
  return (
    <Dashboard
      title="Volunteer desk"
      tabs={{ assignments: 'Deliveries', requests: 'Assisted requests' }}
      create="Assisted request"
    />
  );
}
