import { useState } from 'react';
import { actions, short, human } from '../utils/workflow';
import { Empty, StatusBadge, Input, Select } from './index';
const stamp = (r) =>
  r.completedAt || r.updatedAt || r.allocatedAt || r.createdAt || '';
function Progress({ title, n, total }) {
  return (
    <div className="progress">
      <span>
        {title} · {n} of {total}
      </span>
      <progress value={n} max={total} />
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
        <small>
          {date &&
            new Date(date).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}{' '}
          · #{short(r.allocationId || r.requestId || r.donationId)}
        </small>
        {(r.status || task) && (
          <StatusBadge>
            {human(type === 'allocations' && task ? task.status : r.status)}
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
    </section>
  );
}
export default function Records({ type, role, data, open }) {
  const [search, find] = useState(''),
    [status, filter] = useState(''),
    [urgency, prioritize] = useState(''),
    [sort, order] = useState('Newest');
  const rows = data[type];
  const states = [...new Set(rows.map((r) => r.status).filter(Boolean))];
  const shown = rows.filter(
    (r) =>
      (!status || status === r.status) &&
      (!urgency || urgency === r.urgency) &&
      Object.values(r)
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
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
  return (
    <>
      <div className="filters">
        <Input
          aria-label="Search records"
          placeholder="Search records…"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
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
          <option>Newest</option>
          <option>Quantity</option>
          {type === 'requests' && <option>Priority</option>}
        </Select>
      </div>
      <div className="records">
        {shown.length ? (
          shown.map((r) => (
            <Record
              key={r.allocationId || r.requestId || r.donationId}
              {...{ row: r, type, role, data, open }}
            />
          ))
        ) : (
          <Empty />
        )}
      </div>
    </>
  );
}
