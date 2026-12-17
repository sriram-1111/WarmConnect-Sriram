import { useEffect, useState } from 'react';
import { useAuth } from '../services/auth/provider';
async function list(api, name) {
  const rows = [];
  let cursor;
  do {
    const params = new URLSearchParams({ limit: '50' });
    if (cursor) params.set('cursor', cursor);
    const { data } = await api('/' + name + '?' + params);
    rows.push(...data.items);
    cursor = data.nextCursor;
  } while (cursor);
  return [name, rows];
}
export function useRecords(sources) {
  const { api } = useAuth();
  const [revision, refresh] = useState(0);
  const [state, set] = useState({});
  useEffect(() => {
    let live = true;
    set({});
    Promise.all(sources.split(' ').map((name) => list(api, name)))
      .then((pairs) => {
        if (live) set({ data: Object.fromEntries(pairs) });
      })
      .catch((e) => {
        if (live) set({ error: e.message });
      });
    return () => {
      live = false;
    };
  }, [sources, api, revision]);
  return { ...state, reload: () => refresh((n) => n + 1) };
}
