import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from '../pages/public';
import { Navbar, ProtectedRoute, homes, Loading } from '../components';
const AuthPage = lazy(() => import('../pages/auth'));
const pages = {
  DONOR: lazy(() => import('../pages/donor')),
  RECIPIENT: lazy(() => import('../pages/recipient')),
  VOLUNTEER: lazy(() => import('../pages/volunteer')),
  NGO_ADMIN: lazy(() => import('../pages/ngo')),
};
export default function App() {
  return (
    <>
      <Navbar />
      <div id="content" tabIndex={-1}>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage register />} />
            {Object.entries(pages).map(([role, Page]) => (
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
            <Route
              path="*"
              element={
                <p className="wrap">
                  Page not found. <a href="/">Return home</a>
                </p>
              }
            />
          </Routes>
        </Suspense>
      </div>
    </>
  );
}
