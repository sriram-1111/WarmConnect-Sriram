import { Routes, Route } from 'react-router-dom';
import Landing from '../pages/public';
import AuthPage from '../pages/auth';
import Donor from '../pages/donor';
import Recipient from '../pages/recipient';
import Volunteer from '../pages/volunteer';
import NGO from '../pages/ngo';
import { Navbar, ProtectedRoute, homes } from '../components';
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        {Object.entries({
          DONOR: Donor,
          RECIPIENT: Recipient,
          VOLUNTEER: Volunteer,
          NGO_ADMIN: NGO,
        }).map(([role, Page]) => (
          <Route
            key={role}
            path={homes[role]}
            element={
              <ProtectedRoute role={role}>
                <Page />
              </ProtectedRoute>
            }
          />
        ))}
        <Route path="*" element={<p className="wrap">Page not found</p>} />
      </Routes>
    </>
  );
}
