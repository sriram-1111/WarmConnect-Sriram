import { Link, Navigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../services/auth/provider';
export const Button = (props) => <button className="btn" {...props} />;
export const Input = (props) => <input className="field" {...props} />;
export const Select = (props) => <select className="field" {...props} />;
export const Textarea = (props) => <textarea className="field" {...props} />;
export const ValidationMessage = ({ children }) => (
  <p role="alert" className="text-red-800">
    {children}
  </p>
);
export const Modal = ({ title, children, onClose, busy = false }) => (
  <dialog
    ref={(node) => {
      if (node && !node.open) node.showModal();
    }}
    aria-label={title}
    onClose={onClose}
    onCancel={(e) => {
      if (busy) e.preventDefault();
    }}
    className="m-auto p-6 rounded-2xl backdrop:bg-black/40"
  >
    <h2>{title}</h2>
    {children}
    <form method="dialog">
      <Button disabled={busy}>Close</Button>
    </form>
  </dialog>
);
export const Card = ({ children }) => (
  <section className="min-w-0 rounded-3xl border border-stone-200 bg-white p-6">
    {children}
  </section>
);
export const StatusBadge = ({ children }) => (
  <span className="badge" data-status={children}>
    {children}
  </span>
);
export const Loading = () => (
  <div role="status" className="skeleton" aria-label="Loading records">
    <i />
    <i />
    <i />
  </div>
);
export const Empty = () => (
  <div className="empty">
    <p>No records yet.</p>
  </div>
);
export const ErrorState = ValidationMessage;
export const Toast = ({ children }) => (
  <aside
    role="status"
    className="fixed bottom-4 right-4 rounded-lg bg-emerald-950 text-white p-4"
  >
    {children}
  </aside>
);
export function DataTable({ rows, columns }) {
  if (!rows.length) return <Empty />;
  return (
    <div className="overflow-auto">
      <table className="w-full text-left whitespace-nowrap">
        <thead>
          <tr>
            {Object.values(columns).map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {Object.keys(columns).map((k) => (
                <td key={k}>
                  {k === 'status' ? (
                    <StatusBadge>{row[k]}</StatusBadge>
                  ) : (
                    row[k]
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export const homes = {
  DONOR: '/donor',
  RECIPIENT: '/recipient',
  VOLUNTEER: '/volunteer',
  NGO_ADMIN: '/ngo',
};
export function ProtectedRoute({ role, children }) {
  const { profile } = useAuth();
  return profile?.role === role ? (
    children
  ) : (
    <Navigate to={homes[profile?.role] || '/login'} replace />
  );
}

export function Brand() {
  return (
    <Link to="/" className="brand">
      <svg viewBox="0 0 44 40" aria-hidden="true" width="41" height="38">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 13 12 34 22 19 32 34 40 13" />
        </g>
        <path d="M22 15C6 6 20-2 22 6 25-2 38 6 22 15" fill="#df8229" />
      </svg>
      WarmConnect
    </Link>
  );
}
export function Navbar() {
  const { profile, signOut } = useAuth();
  const [show, toggle] = useState(false);
  return (
    <header className={profile ? 'private' : 'public'}>
      <nav className="wrap">
        <Brand />
        {profile ? (
          <div className="account">
            <Link to={homes[profile.role]}>Dashboard</Link>
            <button onClick={signOut}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        ) : (
          <>
            <div
              className={'menu ' + (show ? 'expanded' : '')}
              id="menu"
              onClick={() => toggle(false)}
            >
              <a href="/#how">How it works</a>
              <Link to="/login">For volunteers</Link>
              <a href="/#help">Help</a>
            </div>
            <div className="account">
              <Link to="/login">Log in</Link>
              <Link className="btn signup" to="/register">
                Get started <ArrowUpRight size={17} />
              </Link>
              <button
                aria-label="Menu"
                aria-expanded={show}
                aria-controls="menu"
                className="mobileOnly"
                onClick={() => toggle(!show)}
              >
                {show ? <X /> : <Menu />}
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
