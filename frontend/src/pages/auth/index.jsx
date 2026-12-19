import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../services/auth/provider';
import { mockMode } from '../../services/api';
import {
  Card,
  Button,
  Input,
  Select,
  homes,
  ErrorState,
} from '../../components';
export default function AuthPage({ register }) {
  const { signIn, signOut, profile, needsProfile, onboard, error } = useAuth();
  const [message, set] = useState(''),
    [busy, lock] = useState(false);
  const [query] = useSearchParams();
  if (profile) return <Navigate replace to={homes[profile.role]} />;
  const role = query.get('role') || sessionStorage.getItem('signup-role');
  async function submit(fn) {
    lock(true);
    set('');
    try {
      await fn();
    } catch (e) {
      set(e.message);
    } finally {
      lock(false);
    }
  }
  return (
    <main className="auth wrap">
      <div className="authArt" aria-hidden="true"></div>
      <Card>
        <h1 className="mb-5">
          {needsProfile
            ? 'Finish your profile'
            : register
              ? 'Create an account'
              : 'Welcome back'}
        </h1>
        {(message || error) && <ErrorState>{message || error}</ErrorState>}
        {needsProfile ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const body = Object.fromEntries(new FormData(e.currentTarget));
                submit(() => onboard(body));
              }}
            >
              <label>
                Display name
                <Input required name="name" maxLength={120} />
              </label>
              <label>
                Account type
                <Select
                  name="role"
                  defaultValue={role === 'RECIPIENT' ? role : 'DONOR'}
                >
                  <option value="DONOR">Donor</option>
                  <option value="RECIPIENT">Recipient</option>
                </Select>
              </label>
              <Button disabled={busy}>Save profile</Button>
            </form>
            <button className="mt-5 underline" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <>
            {mockMode ? (
              <>
                <p className="mb-5">
                  Choose a demo profile. Switch roles by signing out in this
                  tab. Use fictional details only.
                </p>
                {Object.keys(homes)
                  .slice(0, register ? 2 : 4)
                  .sort((a, b) => Number(b === role) - Number(a === role))
                  .map((r) => (
                    <Button
                      disabled={busy}
                      key={r}
                      className="btn rolebtn"
                      onClick={() => submit(() => signIn(r))}
                    >
                      {r.replace('_', ' ')}
                    </Button>
                  ))}
              </>
            ) : (
              <>
                <p className="mb-5">
                  {register
                    ? 'Choose Sign up on the secure Amazon Cognito page. Verify your email, then finish your donor or recipient profile here.'
                    : 'Sign in through Amazon Cognito. Choose Forgot your password on the next screen for recovery.'}
                </p>
                <Button
                  disabled={busy}
                  onClick={() => submit(() => signIn(register ? role : null))}
                >
                  Continue with Cognito
                </Button>
              </>
            )}
            <Link
              className="block underline mt-5"
              to={register ? '/login' : '/register'}
            >
              {register ? 'Log in' : 'Create an account'}
            </Link>
          </>
        )}
      </Card>
    </main>
  );
}
