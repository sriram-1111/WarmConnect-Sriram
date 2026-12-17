import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/auth/provider';
import { mockMode } from '../../services/api';
import { Card, Button, homes } from '../../components';
export default function AuthPage({ register }) {
  const { signIn } = useAuth(),
    navigate = useNavigate();
  return (
    <main className="mx-auto max-w-lg px-5 py-16">
      <Card>
        <h1 className="text-4xl mb-5">
          {register ? 'Create an account' : 'Welcome back'}
        </h1>
        {mockMode ? (
          <>
            <p className="mb-6">
              Local demo only. Select a sample{' '}
              {register ? 'account type' : 'profile'} to explore.
            </p>
            {Object.keys(homes)
              .slice(0, register ? 2 : 4)
              .map((role) => (
                <Button
                  key={role}
                  className="btn w-full mb-3"
                  onClick={async () => {
                    await signIn(role);
                    navigate(homes[role]);
                  }}
                >
                  {role.replace('_', ' ')}
                </Button>
              ))}
          </>
        ) : (
          <p>Cognito account access is awaiting integration.</p>
        )}
        <Link
          className="block underline mt-4"
          to={register ? '/login' : '/register'}
        >
          {register ? 'Log in' : 'Create an account'}
        </Link>
      </Card>
    </main>
  );
}
