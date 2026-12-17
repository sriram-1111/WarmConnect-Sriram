import { fail } from '../utils/http.js';
export function requireOwner(actor, ownerId) {
  if (actor.role !== 'NGO_ADMIN' && (!ownerId || actor.userId !== ownerId))
    fail(403, 'Resource access denied');
}
export async function authorize(event, route, load) {
  const claims = event.requestContext?.authorizer?.jwt?.claims;
  if (!claims?.sub || claims.token_use !== 'access')
    fail(401, 'Access token required');
  const actor = await load(claims.sub);
  if (route.name === 'onboard') {
    if (actor) fail(409, 'Profile already exists');
    return { userId: claims.sub };
  }
  if (!actor && route.name === 'me') fail(404, 'Profile missing');
  if (
    actor?.userId !== claims.sub ||
    actor.accountStatus !== 'ACTIVE' ||
    !route.roles.includes(actor.role)
  )
    fail(403, 'Access denied');
  return actor;
}
