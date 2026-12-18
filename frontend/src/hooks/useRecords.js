import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../services/auth/provider';
const changes = {
  'Receive donation': ['donations', 'inventory'],
  'New donation': ['donations'],
  'Allocate stock': ['requests', 'donations', 'inventory', 'allocations'],
  'Assign volunteer': ['assignments'],
  'Confirm delivery': [
    'requests',
    'assignments',
    'history',
    'allocations',
    'donations',
  ],
  'Start delivery': ['assignments'],
  'Accept task': ['assignments'],
  'Report handoff': ['assignments'],
};
// Keep a bounded working set per source, even with sparsely filtered DynamoDB pages.
async function windowOf(api, name, start, signal) {
  const rows = [];
  let cursor = start;
  for (let i = 0; i < 4; i++) {
    const params = new URLSearchParams({ limit: '50' });
    if (cursor) params.set('cursor', cursor);
    const { data } = await api('/' + name + '?' + params, { signal });
    rows.push(...data.items);
    cursor = data.nextCursor;
    if (!cursor) break;
  }
  return { name, rows, next: cursor, start };
}
export function useRecords(sources) {
  const { api } = useAuth();
  const controller = useRef(null);
  const [state, set] = useState({ pages: {} });
  const load = useCallback(
    async (action, only, start) => {
      controller.current?.abort();
      const job = new AbortController();
      controller.current = job;
      set((old) => ({ ...old, error: null, pending: true }));
      try {
        const affected = changes[action] ?? ['requests'];
        const names = sources
          .split(' ')
          .filter((n) => (only ? n === only : !action || affected.includes(n)));
        const results = await Promise.all(
          names.map((n) => windowOf(api, n, start, job.signal)),
        );
        if (job.signal.aborted) return;
        set((old) => {
          const data = { ...old.data },
            pages = { ...old.pages };
          for (const result of results) {
            data[result.name] = result.rows;
            pages[result.name] = result;
          }
          return { data, pages, pending: false };
        });
      } catch (err) {
        if (!job.signal.aborted)
          set((old) => ({ ...old, error: err.message, pending: false }));
      }
    },
    [api, sources],
  );
  useEffect(() => {
    load();
    return () => controller.current?.abort();
  }, [load]);
  return { ...state, reload: load };
}
