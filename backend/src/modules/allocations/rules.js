import { positive } from '../../validation/index.js';
import { fail } from '../../utils/http.js';
// Pure calculations only. Callers must commit all changes in a single conditional transaction.
export function reserve(d, r, n) {
  if (!positive(n)) fail(400, 'Invalid quantity');
  if (
    !d.receivedAt ||
    !['AVAILABLE', 'PARTIALLY_ALLOCATED'].includes(d.status) ||
    !['APPROVED', 'PARTIALLY_ALLOCATED'].includes(r.status) ||
    !d.category ||
    d.category !== r.category ||
    !(d.availableQuantity >= n && r.remainingQuantity >= n)
  )
    fail(409, 'Allocation conflict');
  function update(row, key) {
    const left = row[key] - n;
    return {
      ...row,
      [key]: left,
      status: left ? 'PARTIALLY_ALLOCATED' : 'FULLY_ALLOCATED',
      version: row.version + 1,
    };
  }
  return [update(d, 'availableQuantity'), update(r, 'remainingQuantity')];
}
