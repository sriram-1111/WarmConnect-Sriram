import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from 'react';
import { createClient, localDb, mockMode, teamDemo } from '../api';
const identity =
  import.meta.env.MODE === 'team-demo' ? undefined : () => import('./cognito');
const Auth = createContext(null);
export const useAuth = () => useContext(Auth);
export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null),
    [ready, setReady] = useState(false),
    [error, setError] = useState(''),
    [needsProfile, setNeeds] = useState(false);
  const store = useRef(null);
  const api = useMemo(() => {
    function expire() {
      setProfile(null);
      setNeeds(false);
      setError('Session expired. Please sign in again.');
      void identity().then(({ cognito }) => cognito().removeUser());
    }
    return createClient({
      profile,
      expire,
      mock: (...args) => store.current(...args),
      accessToken: async () => {
        const user = await identity()
          .then((m) => m.currentUser())
          .catch(() => null);
        if (!user || user.expired) {
          expire();
          throw Error('Session expired');
        }
        return user.access_token;
      },
    });
  }, [profile]);
  async function demo(role) {
    if (
      import.meta.env.MODE === 'team-demo' ||
      (import.meta.env.DEV && mockMode)
    ) {
      const { profiles, createMock } = await import('../../mocks/adapter');
      if (!localDb) store.current ??= createMock(sessionStorage);
      sessionStorage.setItem('demo-role', role);
      setProfile(profiles.find((p) => p.role === role));
    }
  }
  useEffect(() => {
    let unsubscribe;
    async function restore() {
      if (mockMode) {
        const role = sessionStorage.getItem('demo-role');
        if (role) await demo(role);
        return;
      }
      if (!import.meta.env.VITE_COGNITO_CLIENT_ID) return;
      const { cognito, currentUser } = await identity();
      const auth = cognito();
      const renew = auth.events.addAccessTokenExpiring(() =>
        currentUser().catch(() =>
          setError('Session renewal failed. Sign in again.'),
        ),
      );
      const expired = auth.events.addAccessTokenExpired(() => {
        setProfile(null);
        setNeeds(false);
        setError('Session expired. Sign in again.');
        void auth.removeUser();
      });
      unsubscribe = () => {
        renew();
        expired();
      };
      const params = new URLSearchParams(location.search);
      const callback =
        location.pathname === '/login' &&
        (params.has('code') || params.has('error'));
      const url = location.href;
      if (callback) history.replaceState({}, '', location.pathname);
      const user = callback
        ? await auth.signinRedirectCallback(url)
        : await currentUser();
      if (!user) return;
      if (user.expired) {
        await auth.removeUser();
        throw Error('Session expired');
      }
      try {
        setProfile((await api('/me')).data);
      } catch (e) {
        if (e.status === 404) setNeeds(true);
        else throw e;
      }
    }
    restore()
      .catch(() =>
        setError(
          'Could not restore account access. Check your connection or sign in again.',
        ),
      )
      .finally(() => setReady(true));
    return () => unsubscribe?.();
  }, []);
  async function signIn(role) {
    setError('');
    if (mockMode) return demo(role);
    if (role) sessionStorage.setItem('signup-role', role);
    else sessionStorage.removeItem('signup-role');
    const { cognito } = await identity();
    await cognito().signinRedirect({ nonce: crypto.randomUUID() });
  }
  async function onboard(body) {
    const { data } = await api('/me/onboard', { method: 'POST', body });
    setProfile(data);
    setNeeds(false);
    sessionStorage.removeItem('signup-role');
  }
  async function signOut() {
    setProfile(null);
    setNeeds(false);
    if (mockMode) sessionStorage.removeItem('demo-role');
    else
      await identity()
        .then((m) => m.logout())
        .catch(() =>
          setError('Hosted sign-out failed. Close this browser session.'),
        );
  }
  if (!ready)
    return (
      <p role="status" className="wrap py-12">
        Checking session…
      </p>
    );
  return (
    <Auth.Provider
      value={{ profile, needsProfile, api, signIn, signOut, onboard, error }}
    >
      {localDb && (
        <div className="demo">
          DynamoDB Local · Shared across tabs · Fictional data only
        </div>
      )}
      {mockMode && !localDb && (
        <div className="demo">
          {teamDemo ? 'Team demo' : 'Local demo'} · Synthetic data only{' '}
          <button
            onClick={() => {
              sessionStorage.setItem(
                'demo-v1',
                JSON.stringify({
                  donations: [],
                  requests: [],
                  assignments: [],
                  allocations: [],
                  history: [],
                }),
              );
              location.reload();
            }}
          >
            Start empty
          </button>
          <button
            onClick={() => {
              sessionStorage.removeItem('demo-v1');
              location.reload();
            }}
          >
            Reset data
          </button>
        </div>
      )}
      {children}
    </Auth.Provider>
  );
}
