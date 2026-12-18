import { events } from '../utils/analysis';
import { short, human } from '../utils/workflow';
import { Modal, Empty } from './index';
import { useState } from 'react';
const date = (value) =>
  new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
export function Activity({ data, open }) {
  const [limit, set] = useState(10);
  const items = ['donations', 'requests', 'allocations', 'assignments']
    .flatMap((type) =>
      (data[type] ?? []).flatMap((row) =>
        events(row).map(([label, at]) => ({ type, row, label, at })),
      ),
    )
    .sort((a, b) => b.at.localeCompare(a.at));
  return (
    <section className="panel">
      <h3>Recent activity</h3>
      <p className="sub">Milestones from your current records</p>
      {items.length ? (
        items.slice(0, limit).map(({ type, row, label, at }, i) => (
          <button key={i} className="event" onClick={() => open({ row, type })}>
            <time>{date(at)}</time>
            <b>{label}</b>
            <span>
              {type} · #
              {short(row.allocationId || row.requestId || row.donationId)}
            </span>
          </button>
        ))
      ) : (
        <Empty />
      )}
      {limit < items.length && (
        <button className="textLink" onClick={() => set(limit + 10)}>
          Show more
        </button>
      )}
    </section>
  );
}
export function Details({ row, type, close }) {
  const timeline = events(row);
  const steps =
    type === 'donations'
      ? ['Submitted', 'Received', 'Allocated', 'Delivered']
      : type === 'requests'
        ? [
            'Submitted',
            row.status === 'REJECTED' ? 'Rejected' : 'Approved',
            'Allocated',
            'Delivered',
          ]
        : type === 'assignments'
          ? [
              'Assigned',
              'Accepted',
              'In transit',
              'Awaiting confirmation',
              'Delivered',
            ]
          : [];
  const stage =
    type === 'donations'
      ? row.confirmedQuantity === row.quantity
        ? 3
        : !row.receivedAt
          ? 0
          : row.availableQuantity === 0
            ? 2
            : 1
      : type === 'requests'
        ? row.status === 'COMPLETED'
          ? 3
          : row.remainingQuantity === 0
            ? 2
            : row.reviewedAt
              ? 1
              : 0
        : steps
            .map((x) => x.toUpperCase().replaceAll(' ', '_'))
            .indexOf(row.status);
  return (
    <Modal
      title={
        type[0].toUpperCase() +
        type.slice(1) +
        ' · ' +
        short(row.allocationId || row.requestId || row.donationId)
      }
      onClose={close}
    >
      <p className="summary">
        {row.quantity ?? row.availableQuantity} ×{' '}
        {row.itemName || human(row.category) || 'units'} ·{' '}
        {human(row.status) || 'in stock'}
      </p>
      {steps.length > 0 && (
        <ol className="timeline">
          {steps
            .slice(0, row.status === 'REJECTED' ? 2 : undefined)
            .map((s, i) => (
              <li className={stage >= i ? 'reached' : ''} key={s}>
                {s}
              </li>
            ))}
        </ol>
      )}
      {timeline.map(([label, at]) => (
        <p key={label}>
          {label} · {date(at)}
        </p>
      ))}
      {row.condition && <p>Condition · {human(row.condition)}</p>}
      {row.confirmedQuantity != null && (
        <p>
          Verified distribution · {row.confirmedQuantity} of {row.quantity}
        </p>
      )}
      {row.remainingQuantity != null && (
        <p>
          Unallocated · {row.remainingQuantity} · Delivered ·{' '}
          {row.deliveredQuantity}
        </p>
      )}
      {row.collectionLocation && <p>Collect at {row.collectionLocation}</p>}
      {(row.location || row.deliveryLocation) && (
        <p>Deliver to {row.location || row.deliveryLocation}</p>
      )}
      {row.rejectionReason && <p>Reason · {row.rejectionReason}</p>}
      {row.confirmationMethod && (
        <p>Verified · {human(row.confirmationMethod)}</p>
      )}
    </Modal>
  );
}
