import Dashboard from '../../layouts/Dashboard';
import { requests } from '../../utils/columns';
export default function Recipient() {
  return (
    <Dashboard title="Recipient dashboard" tabs={{ 'My requests': requests }} />
  );
}
