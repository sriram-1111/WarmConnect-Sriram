import { now, commit, page, put } from '../../database/store.js';
export const me = ({
  actor: { userId, name, role, accountStatus, createdAt, updatedAt },
}) => ({ userId, name, role, accountStatus, createdAt, updatedAt });
export function onboard({ actor, body }) {
  const createdAt = now();
  return commit(
    put('profiles', {
      userId: actor.userId,
      name: body.name.trim(),
      role: body.role,
      accountStatus: 'ACTIVE',
      createdAt,
      updatedAt: createdAt,
    }),
  );
}
export const volunteers = ({ query }) =>
  page(
    'profiles',
    query,
    { role: 'VOLUNTEER', accountStatus: 'ACTIVE' },
    ({ userId, name }) => ({ userId, name }),
  );
