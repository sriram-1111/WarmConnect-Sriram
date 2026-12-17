import Dashboard from '../../layouts/Dashboard';
import { requests, jobs } from '../../utils/columns';
export default function Volunteer() {
  return (
    <Dashboard
      title="Volunteer dashboard"
      tabs={{ Assignments: jobs, 'Assisted requests': requests }}
    />
  );
}
