import { useState, useEffect, lazy, Suspense } from 'react';
import {
  RefreshCw,
  Plus,
  ChartNoAxesCombined,
  Package,
  Truck,
  ClipboardList,
  Boxes,
  History,
  Users,
  Clock3,
  PackageCheck,
  Search,
  X,
} from 'lucide-react';
import { Loading, ErrorState } from '../components';
import Records from '../components/Records';
import { Activity, Details } from '../components/Activity';
import { useAuth } from '../services/auth/provider';
import { useRecords } from '../hooks/useRecords';
import { statistics, short, human } from '../utils/workflow';
const ActionDialog = lazy(() => import('../components/ActionDialog'));
const Overview = lazy(() => import('../components/Overview'));
const Stock = lazy(() =>
  import('../components/Overview').then((m) => ({ default: m.Stock })),
);
const icons = {
  overview: ChartNoAxesCombined,
  donations: Package,
  inventory: Boxes,
  requests: ClipboardList,
  allocations: PackageCheck,
  assignments: Truck,
  history: History,
  activity: Clock3,
  volunteers: Users,
};
function Directory({ data }) {
  return (
    <section className="panel">
      <h3>Active volunteers</h3>
      <p className="sub">
        Assign from Allocations. Account permissions are managed by the
        authorized operator.
      </p>
      {data.volunteers.length === 0 && <p>No active volunteers.</p>}
      {data.volunteers.map((v) => {
        const tasks = data.assignments.filter(
            (r) => r.volunteerId === v.userId,
          ),
          done = tasks.filter((r) => r.status === 'DELIVERED').length;
        return (
          <div className="event" key={v.userId}>
            <b>
              {v.name} · #{short(v.userId)}
            </b>
            <span>{tasks.length - done} open</span>
            <span>{done} completed</span>
          </div>
        );
      })}
    </section>
  );
}
export default function Dashboard({ title, tabs, create }) {
  const {
    profile: { role, name },
  } = useAuth();
  const admin = role === 'NGO_ADMIN';
  const links = admin
    ? {
        overview: 'Overview',
        ...tabs,
        volunteers: 'Volunteers',
        activity: 'Activity',
      }
    : { ...tabs, activity: 'Activity' };
  const [tab, select] = useState(Object.keys(links)[0]),
    [dialog, open] = useState(null),
    [notice, notify] = useState(''),
    [initial, init] = useState('');
  const [text, find] = useState(''),
    [search, debounce] = useState('');
  useEffect(() => {
    const t = setTimeout(() => debounce(text.toLowerCase().trim()), 180);
    return () => clearTimeout(t);
  }, [text]);
  const { data, error, reload, pending, pages } = useRecords(
    Object.keys(tabs).join(' ') + (admin ? ' volunteers' : ''),
  );
  function go(key, status = '') {
    select(key);
    init(status);
    notify('');
    find('');
    debounce('');
  }
  function done(action) {
    open(null);
    if (create === action)
      go(action === 'New donation' ? 'donations' : 'requests');
    notify(
      {
        'Allocate stock':
          'Stock reserved. Open Allocations to assign a volunteer.',
        'Assign volunteer': 'Task assigned. Follow progress in Deliveries.',
        'Confirm delivery': 'Delivery confirmed. See History.',
        'New donation': 'Donation submitted for physical receipt.',
        'Assisted request': 'Assisted request submitted.',
        'New request': 'Request submitted for review.',
      }[action] || 'Changes saved.',
    );
    reload(action);
  }
  const limited = Object.values(pages).some((p) => p.next || p.start);
  const partial = pages[tab];
  const matches =
    search && data
      ? Object.keys(data).filter((k) =>
          data[k].some((r) =>
            Object.values(r).join(' ').toLowerCase().includes(search),
          ),
        )
      : [];
  return (
    <main className="desk">
      <aside>
        <div className="profile">
          <span>{name.slice(0, 1)}</span>
          <div>
            <b>{name}</b>
            <small>{human(role)}</small>
          </div>
        </div>
        <div className="tabs">
          {Object.entries(links).map(([key, label]) => {
            const Icon = icons[key];
            return (
              <button
                key={key}
                aria-pressed={tab === key}
                onClick={() => go(key)}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </div>
      </aside>
      <div className="board">
        <div className="topline">
          <h1>{admin && tab !== 'overview' ? links[tab] : title}</h1>
          <div className="tools">
            <label className="search">
              <Search size={17} />
              <input
                aria-label="Search all records"
                placeholder="Search all records"
                value={text}
                onChange={(e) => find(e.target.value)}
              />
            </label>
            <button
              className="icon"
              aria-label="Refresh"
              disabled={pending}
              onClick={() => {
                notify('');
                reload();
              }}
            >
              <RefreshCw size={17} />
            </button>
            {create && (
              <button
                className="btn"
                disabled={!data || pending}
                onClick={() => open({ action: create })}
              >
                <Plus size={17} />
                {create}
              </button>
            )}
          </div>
        </div>
        {notice && (
          <p role="status" className="notice">
            {notice}
            <button aria-label="Dismiss" onClick={() => notify('')}>
              <X size={16} />
            </button>
          </p>
        )}
        {error && (
          <div className="notice">
            <ErrorState>{error}</ErrorState>
            <button onClick={() => reload()}>Retry</button>
          </div>
        )}
        {pending && data && (
          <p role="status" className="sub">
            Updating records…
          </p>
        )}
        {!data ? (
          !error && <Loading />
        ) : (
          <>
            {limited && (
              <div className="warning">
                Partial dataset. Totals and search cover loaded records only.
                Open each section to browse more. Reports and recommendations
                require a complete view.
              </div>
            )}
            {search && (
              <div className="hits" role="status">
                {matches.length ? 'Matches in' : 'No matching records'}{' '}
                {matches.map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      select(k);
                      init('');
                    }}
                  >
                    {links[k]}
                  </button>
                ))}
                <button onClick={() => find('')}>Clear</button>
              </div>
            )}
            <dl className="metrics">
              {Object.entries(statistics(data, role)).map(([key, n]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{n}</dd>
                </div>
              ))}
            </dl>
            <Suspense fallback={<Loading />}>
              {tab === 'overview' ? (
                limited ? (
                  <p>Open individual sections to review the loaded batches.</p>
                ) : (
                  <Overview {...{ data, open, go }} />
                )
              ) : tab === 'activity' ? (
                <Activity {...{ data, open }} />
              ) : tab === 'volunteers' ? (
                <Directory
                  data={{
                    ...data,
                    volunteers: data.volunteers.filter((v) =>
                      Object.values(v).join(' ').toLowerCase().includes(search),
                    ),
                  }}
                />
              ) : (
                <>
                  {tab === 'inventory' && <Stock data={data} />}
                  <Records
                    key={tab + initial + search + (partial?.start ?? '')}
                    {...{ type: tab, role, data, open, search, initial }}
                  />
                </>
              )}
              {dialog &&
                (dialog.action ? (
                  <ActionDialog
                    {...dialog}
                    data={data}
                    close={() => open(null)}
                    done={done}
                  />
                ) : (
                  <Details {...dialog} close={() => open(null)} />
                ))}
            </Suspense>
            {partial && (partial.start || partial.next) && (
              <div className="pagination">
                <button
                  disabled={!partial.start || pending}
                  onClick={() => reload(null, tab)}
                >
                  First batch
                </button>
                <button
                  disabled={!partial.next || pending}
                  onClick={() => reload(null, tab, partial.next)}
                >
                  Next batch
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
