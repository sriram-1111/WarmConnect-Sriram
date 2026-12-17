import { useEffect, useState } from 'react';
import { useAuth } from '../services/auth/provider';
export function useRecords(path) {
  const { api } = useAuth();
  const [state, set] = useState({});
  useEffect(() => {
    let live = true;
    set({});
    api(path)
      .then(({ data }) => {
        if (live) set({ rows: data.items });
      })
      .catch((e) => {
        if (live) set({ error: e.message });
      });
    return () => {
      live = false;
    };
  }, [path, api]);
  return state;
}
