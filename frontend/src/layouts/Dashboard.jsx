import { useState } from 'react';
import { RefreshCw, Plus } from 'lucide-react';
import { Loading, ErrorState } from '../components';
import Records from '../components/Records';
import ActionDialog from '../components/ActionDialog';
import { useAuth } from '../services/auth/provider';
import { useRecords } from '../hooks/useRecords';
import { statistics } from '../utils/workflow';
export default function Dashboard({ title, tabs, create }) {
  const {
    profile: { role, name },
  } = useAuth();
  const [tab, select] = useState(Object.keys(tabs)[0]),
    [dialog, open] = useState(null),
    [notice, notify] = useState('');
  const { data, error, reload } = useRecords(
    Object.keys(tabs).join(' ') + (role === 'NGO_ADMIN' ? ' volunteers' : ''),
  );
  function done(action) {
    open(null);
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
    if (create === action)
      select(action === 'New donation' ? 'donations' : 'requests');
    reload();
  }
  return (
    <main className="wrap board">
      <div className="flex justify-between flex-wrap gap-5 items-center">
        <div>
          <p className="eyebrow">{name}</p>
          <h1>{title}</h1>
        </div>
        <div className="flex gap-3">
          {create && (
            <button
              className="btn"
              disabled={!data}
              onClick={() => open({ action: create })}
            >
              <Plus size={18} />
              {create}
            </button>
          )}
          <button
            aria-label="Refresh"
            className="btn secondary"
            onClick={() => {
              notify('');
              reload();
            }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      {error ? (
        <>
          <ErrorState>{error}</ErrorState>
          <button className="underline" onClick={reload}>
            Retry
          </button>
        </>
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <dl className="metrics">
            {Object.entries(statistics(data, role)).map(([key, n]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
          <div className="tabs">
            {Object.entries(tabs).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={tab === key}
                onClick={() => {
                  select(key);
                  notify('');
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <Records key={tab} {...{ type: tab, role, data, open }} />
          {dialog && (
            <ActionDialog
              {...dialog}
              data={data}
              close={() => open(null)}
              done={done}
            />
          )}
        </>
      )}
    </main>
  );
}
