import { Link, Navigate } from 'react-router-dom';
import { HeartHandshake, ArrowUpRight } from 'lucide-react';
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
export const Modal = ({ title, children, onClose }) => (
  <dialog
    ref={(node) => {
      if (node && !node.open) node.showModal();
    }}
    aria-label={title}
    onClose={onClose}
    className="m-auto p-6 rounded-2xl backdrop:bg-black/40"
  >
    <h2>{title}</h2>
    {children}
    <form method="dialog">
      <Button>Close</Button>
    </form>
  </dialog>
);
export const Card = ({ children }) => (
  <section className="min-w-0 rounded-3xl border border-stone-200 bg-white p-6">
    {children}
  </section>
);
export const StatusBadge = ({ children }) => (
  <span className="rounded-full bg-emerald-50 text-emerald-900 px-3 py-1 text-xs font-bold">
    {children}
  </span>
);
export const Loading = () => <p role="status">Loading records…</p>;
export const Empty = () => <p>No records yet.</p>;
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
export function Navbar() {
  const { profile, signOut } = useAuth();
  return (
    <header>
      <nav className="wrap flex items-center justify-between gap-3">
        <Link to="/" className="brand flex items-center gap-2">
          <HeartHandshake size={34} strokeWidth={2.3} />
          WarmConnect
        </Link>
        <a className="hidden md:block ml-auto mr-8" href="/#how">
          How it works
        </a>
        {profile ? (
          <>
            <Link to={homes[profile.role]}>Dashboard</Link>
            <button onClick={signOut}>Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link className="btn hidden! sm:flex!" to="/register">
              Get started <ArrowUpRight size={18} />
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
export function Sidebar({ tabs, current, onChange }) {
  return (
    <aside className="flex gap-2 flex-wrap md:flex-col">
      {tabs.map((tab) => (
        <button
          className="rounded-xl text-left p-3 aria-pressed:bg-emerald-100"
          key={tab}
          aria-pressed={current === tab}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </aside>
  );
}
