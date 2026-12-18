import { createHash, randomUUID } from 'node:crypto';
import { validId } from '../validation/index.js';
import { fail } from './http.js';
// UUIDv8 scoped by verified subject. Conditional creation rejects replays.
export function submissionId(subject, key) {
  if (key === undefined) return randomUUID();
  if (!validId(key)) fail(400, 'Idempotency-Key must be a UUID');
  const bytes = createHash('sha256')
    .update(subject + '|' + key.toLowerCase())
    .digest();
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = bytes.toString('hex', 0, 16);
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join('-');
}
