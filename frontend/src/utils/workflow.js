export const nextStep = {
  ASSIGNED: 'ACCEPTED',
  ACCEPTED: 'IN_TRANSIT',
  IN_TRANSIT: 'AWAITING_CONFIRMATION',
};
export const short = (id) => id?.slice(-8);
export const human = (value) => value?.replaceAll('_', ' ').toLowerCase();
export function statistics(data, role) {
  const { donations, requests, inventory, assignments, history } = data;
  const count = (rows, status) =>
    rows.filter((r) => r.status === status).length;
  const sum = (rows, key) => rows.reduce((n, r) => n + (r[key] ?? 0), 0);
  switch (role) {
    case 'DONOR':
      return {
        'Units delivered': sum(donations, 'confirmedQuantity'),
        'Units offered': sum(donations, 'quantity'),
        'Awaiting receipt': count(donations, 'SUBMITTED'),
        'Units allocated': donations.reduce(
          (n, d) => n + (d.receivedAt ? d.quantity - d.availableQuantity : 0),
          0,
        ),
      };
    case 'RECIPIENT':
      return {
        Requests: requests.length,
        'Pending review': count(requests, 'PENDING'),
        'Units delivered': sum(requests, 'deliveredQuantity'),
      };
    case 'VOLUNTEER':
      return {
        'New tasks': count(assignments, 'ASSIGNED'),
        'In transit': count(assignments, 'IN_TRANSIT'),
        Completed: count(assignments, 'DELIVERED'),
      };
    default:
      return {
        'Lots to receive': count(donations, 'SUBMITTED'),
        'Units in stock': sum(inventory, 'availableQuantity'),
        'Pending requests': count(requests, 'PENDING'),
        'Units delivered': sum(history, 'quantity'),
      };
  }
}
export function actions(type, row, role, data) {
  if (role === 'VOLUNTEER' && type === 'assignments')
    return nextStep[row.status]
      ? [
          {
            ASSIGNED: 'Accept task',
            ACCEPTED: 'Start delivery',
            IN_TRANSIT: 'Report handoff',
          }[row.status],
        ]
      : [];
  if (role !== 'NGO_ADMIN') return [];
  if (type === 'donations' && row.status === 'SUBMITTED')
    return ['Receive donation'];
  if (type === 'requests') {
    if (row.status === 'PENDING') return ['Approve', 'Reject'];
    if (['APPROVED', 'PARTIALLY_ALLOCATED'].includes(row.status))
      return ['Allocate stock'];
  }
  if (
    type === 'allocations' &&
    row.status === 'ALLOCATED' &&
    !data.assignments.some((j) => j.allocationId === row.allocationId)
  )
    return ['Assign volunteer'];
  if (type === 'assignments' && row.status === 'AWAITING_CONFIRMATION')
    return ['Confirm delivery'];
  return [];
}
export function operation(action, row, values, id) {
  if (values.quantity) values.quantity = Number(values.quantity);
  switch (action) {
    case 'New donation':
      return ['/donations', values];
    case 'New request':
      return ['/requests', { ...values, requestType: 'SELF' }];
    case 'Assisted request':
      return [
        '/requests',
        {
          ...values,
          requestType: 'VOLUNTEER_ASSISTED',
          beneficiaryConsent: values.beneficiaryConsent === 'on',
        },
      ];
    case 'Receive donation':
      return ['/donations/' + row.donationId + '/receive'];
    case 'Approve':
      return ['/requests/' + row.requestId + '/approve'];
    case 'Reject':
      return ['/requests/' + row.requestId + '/reject', values];
    case 'Allocate stock':
      return [
        '/allocations',
        { ...values, allocationId: id, requestId: row.requestId },
      ];
    case 'Assign volunteer':
      return ['/assignments', { ...values, allocationId: row.allocationId }];
    case 'Confirm delivery':
      return ['/assignments/' + row.allocationId + '/confirm', values];
    case 'Accept task':
    case 'Start delivery':
    case 'Report handoff':
      return [
        '/assignments/' + row.allocationId + '/status',
        { status: nextStep[row.status] },
        'PATCH',
      ];
    default:
      throw Error('Unknown action');
  }
}
