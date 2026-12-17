import { createContext, useContext, useMemo, useState, useRef } from 'react';
import { createClient } from '../api';
const Auth = createContext(null);
export const useAuth = () => useContext(Auth);
export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const store = useRef(null);
  const session = useMemo(
    () => ({
      profile,
      accessToken: async () => null,
      signOut: () => setProfile(null),
      mock: (...args) => store.current(...args),
      async signIn(role) {
        if (import.meta.env.DEV && import.meta.env.VITE_API_MODE === 'mock') {
          const { profiles, createMock } = await import('../../mocks/adapter');
          store.current ??= createMock();
          setProfile(profiles.find((p) => p.role === role));
          return;
        }
        throw Error('Cognito sign-in is pending integration.');
      },
    }),
    [profile],
  );
  const api = useMemo(() => createClient(session), [session]);
  return <Auth.Provider value={{ ...session, api }}>{children}</Auth.Provider>;
}
