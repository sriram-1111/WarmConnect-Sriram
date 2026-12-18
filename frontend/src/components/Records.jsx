import { useState } from 'react';
import { actions, short, human } from '../utils/workflow';
import { Empty, StatusBadge, Select } from './index';
const stamp = (r) =>
  r.completedAt || r.updatedAt || r.allocatedAt || r.createdAt || '';
function Progress({ title, n, total }) {
  return (
    <div className="progress">
      <span>
        {title} · {n} of {total}
      </span>
      <progress aria-label={title} value={n} max={total} />
    </div>
  );
}
function Record({ row: r, type, role, data, open }) {
  const a = data.allocations?.find((x) => x.allocationId === r.allocationId);
  const lot = data.donations?.find(
    (x) => x.donationId === (r.donationId || a?.donationId),
  );
  const req = data.requests?.find((x) => x.requestId === r.requestId);
  const task = data.assignments?.find((x) => x.allocationId === r.allocationId);
  const volunteer = data.volunteers?.find(
    (x) => x.userId === task?.volunteerId,
  );
  const category = r.category || lot?.category || req?.category;
  const date = stamp(r);
  const choices = actions(type, r, role, data);
  return (
    <section className="record">
      <div className="flex gap-2 flex-wrap items-center justify-between">
        <span className="tag">
          #{short(r.allocationId || r.requestId || r.donationId)}
        </span>
        {(r.status || task) && (
          <StatusBadge>
            {human(
              type === 'allocations' && task
                ? task.status
                : r.status || task?.status,
            )}
          </StatusBadge>
        )}
      </div>
      <h3>
        {r.itemName || lot?.itemName || human(category) || 'Delivery'}{' '}
        <span>× {r.quantity ?? r.availableQuantity}</span>
      </h3>
      {r.urgency && (
        <p className={r.urgency === 'HIGH' ? 'text-red-800 font-semibold' : ''}>
          {human(r.urgency)} priority · {human(r.requestType)}{' '}
          {r.beneficiaryReference}
        </p>
      )}
      {r.condition && (
        <p>
          {human(r.category)} · {human(r.condition)} condition
        </p>
      )}
      {r.collectionLocation && <p>Collect at {r.collectionLocation}</p>}
      {(r.deliveryLocation || r.location) && (
        <p>Deliver to {r.deliveryLocation || r.location}</p>
      )}
      {type === 'allocations' && (
        <p>
          Request #{short(r.requestId)} · {req?.location}
        </p>
      )}
      {volunteer && <p>Volunteer · {volunteer.name}</p>}
      {r.rejectionReason && <p>Reason · {r.rejectionReason}</p>}
      {type === 'donations' &&
        (r.receivedAt ? (
          <Progress
            title="Allocated"
            n={r.quantity - r.availableQuantity}
            total={r.quantity}
          />
        ) : (
          <p>Waiting for physical receipt</p>
        ))}
      {type === 'donations' && r.confirmedQuantity > 0 && (
        <p className="verified">{r.confirmedQuantity} confirmed delivered</p>
      )}
      {type === 'requests' && r.status !== 'REJECTED' && (
        <>
          <Progress
            title="Allocated"
            n={r.quantity - r.remainingQuantity}
            total={r.quantity}
          />
          <Progress
            title="Delivered"
            n={r.deliveredQuantity}
            total={r.quantity}
          />
        </>
      )}
      {type === 'inventory' && <p>{r.category} · available for allocation</p>}
      {type === 'history' && <p>Confirmed · request #{short(r.requestId)}</p>}
      {choices.length > 0 && (
        <div className="flex gap-3 flex-wrap pt-4">
          {choices.map((label, i) => (
            <button
              key={label}
              className={i ? 'btn secondary' : 'btn'}
              onClick={() => open({ action: label, row: r })}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="meta">
        <span>
          {date &&
            new Date(date).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
        </span>
        <button className="detail" onClick={() => open({ row: r, type })}>
          View details
        </button>
      </div>
    </section>
  );
}

export default function Records({ type, role, data, open, search, initial }) {
  const [status, filter] = useState(initial || ''),
    [urgency, prioritize] = useState(''),
    [sort, order] = useState(type === 'inventory' ? 'Quantity' : 'Newest'),
    [page, move] = useState(0);
  const rows = data[type];
  const states = [
    ...new Set([
      ...rows.map((r) => r.status).filter(Boolean),
      ...(status ? [status] : []),
    ]),
  ];
  const shown = rows.filter(
    (r) =>
      (!status || status === r.status) &&
      (!urgency || urgency === r.urgency) &&
      Object.values(r).join(' ').toLowerCase().includes(search),
  );
  const ranks = ['HIGH', 'MEDIUM', 'LOW'];
  shown.sort((a, b) =>
    sort === 'Priority'
      ? ranks.indexOf(a.urgency) - ranks.indexOf(b.urgency)
      : sort === 'Quantity'
        ? (b.quantity ?? b.availableQuantity) -
          (a.quantity ?? a.availableQuantity)
        : stamp(b).localeCompare(stamp(a)),
  );
  const last = Math.max(0, Math.ceil(shown.length / 6) - 1),
    index = Math.min(last, page);
  return (
    <>
      <div className="filters" onChange={() => move(0)}>
        <strong>
          {shown.length} {shown.length === 1 ? 'record' : 'records'}
        </strong>
        {!!states.length && (
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All statuses</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {human(s)}
              </option>
            ))}
          </Select>
        )}
        {type === 'requests' && (
          <Select
            aria-label="Urgency"
            value={urgency}
            onChange={(e) => prioritize(e.target.value)}
          >
            <option value="">All priorities</option>
            {ranks.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </Select>
        )}
        <Select
          aria-label="Sort"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {type !== 'inventory' && <option>Newest</option>}
          <option>Quantity</option>
          {type === 'requests' && <option>Priority</option>}
        </Select>
      </div>
      <div className="records">
        {shown.length ? (
          shown
            .slice(6 * index, 6 * index + 6)
            .map((r) => (
              <Record
                key={r.allocationId || r.requestId || r.donationId}
                {...{ row: r, type, role, data, open }}
              />
            ))
        ) : (
          <Empty />
        )}
      </div>
      {last > 0 && (
        <div className="pagination">
          <button disabled={!index} onClick={() => move(index - 1)}>
            Previous
          </button>
          {index + 1} / {last + 1}
          <button disabled={index === last} onClick={() => move(index + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
