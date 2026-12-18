// Only server-authorized, received inventory is eligible. No location inference.
export const categories = ['BLANKET', 'JACKET', 'SWEATER'];
const priority = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const eligible = (r) =>
  ['APPROVED', 'PARTIALLY_ALLOCATED'].includes(r.status) &&
  r.remainingQuantity > 0;
export function recommend({ requests, inventory, donations }) {
  const received = new Set(
    donations
      .filter(
        (d) =>
          d.receivedAt &&
          ['AVAILABLE', 'PARTIALLY_ALLOCATED'].includes(d.status),
      )
      .map((d) => d.donationId),
  );
  const lots = inventory
    .filter((d) => received.has(d.donationId) && d.availableQuantity > 0)
    .sort(
      (a, b) =>
        b.availableQuantity - a.availableQuantity ||
        a.donationId.localeCompare(b.donationId),
    );
  const queue = requests
    .filter((r) => eligible(r) && r.reviewedAt)
    .sort(
      (a, b) =>
        priority[a.urgency] - priority[b.urgency] ||
        Date.parse(a.reviewedAt) - Date.parse(b.reviewedAt) ||
        a.requestId.localeCompare(b.requestId),
    );
  // Simulate reservations in order so separate suggestions never spend the same units.
  const balance = new Map(lots.map((d) => [d.donationId, d.availableQuantity]));
  const decisions = [];
  for (const request of queue) {
    const lot = lots.find(
      (d) => d.category === request.category && balance.get(d.donationId) > 0,
    );
    if (!lot) continue;
    const available = balance.get(lot.donationId);
    const quantity = Math.min(available, request.remainingQuantity);
    balance.set(lot.donationId, available - quantity);
    decisions.push({
      request,
      lot,
      quantity,
      reason:
        request.urgency.toLowerCase() +
        ' priority · approved ' +
        request.reviewedAt.slice(0, 10) +
        ' · ' +
        available +
        ' available in this lot · ' +
        (quantity < request.remainingQuantity
          ? 'partial fill'
          : 'covers remaining need'),
    });
  }
  return decisions;
}
export function summary({ donations, requests, history }) {
  return categories.map((category) => {
    const lots = donations.filter(
      (d) => d.category === category && d.receivedAt,
    );
    const sum = (rows, k) => rows.reduce((n, x) => n + x[k], 0);
    const demand = sum(
      requests.filter((r) => eligible(r) && r.category === category),
      'remainingQuantity',
    );
    const available = sum(lots, 'availableQuantity');
    return {
      category,
      received: sum(lots, 'quantity'),
      delivered: sum(
        history.filter((h) => h.category === category),
        'quantity',
      ),
      available,
      demand,
      shortage: Math.max(0, demand - available),
    };
  });
}
export function csv(data) {
  // Fixed labels and numeric aggregates only. No user-controlled cells or identifiers.
  const rows = summary(data);
  return [
    Object.keys(rows[0]).join(','),
    ...rows.map((r) => Object.values(r).join(',')),
  ].join('\r\n');
}
export function events(r) {
  return [
    ['Submitted', r.createdAt],
    ['Physically received', r.receivedAt],
    [r.status === 'REJECTED' ? 'Rejected' : 'Approved', r.reviewedAt],
    ['Reserved', r.allocatedAt],
    ['Assigned', r.assignedAt],
    ['Accepted', r.acceptedAt],
    ['In transit', 'IN_TRANSIT' === r.status && r.updatedAt],
    ['Handoff reported', r.status === 'AWAITING_CONFIRMATION' && r.updatedAt],
    ['Delivery confirmed', r.completedAt || r.deliveredAt],
    [
      'Allocation updated',
      r.createdAt &&
        r.version > 2 &&
        !r.confirmedQuantity &&
        !r.deliveredQuantity &&
        r.updatedAt,
    ],
    [
      'Progress updated',
      r.createdAt &&
        (r.confirmedQuantity || r.deliveredQuantity) &&
        r.updatedAt,
    ],
  ].filter(([, time]) => time);
}
