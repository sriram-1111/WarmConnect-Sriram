import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
const {
  VITE_COGNITO_DOMAIN: domain,
  VITE_COGNITO_USER_POOL_ID: pool,
  VITE_COGNITO_CLIENT_ID: client_id,
  VITE_AUTH_REDIRECT_URL: redirect_uri,
} = import.meta.env;
let manager;
export function cognito() {
  if (manager) return manager;
  if (
    !domain?.startsWith('https://') ||
    !pool ||
    !client_id ||
    redirect_uri !== location.origin + '/login'
  )
    throw Error('Check Cognito configuration and callback URL.');
  const authority =
    'https://cognito-idp.' + pool.split('_')[0] + '.amazonaws.com/' + pool;
  manager = new UserManager({
    authority,
    client_id,
    redirect_uri,
    response_type: 'code',
    scope: 'openid email profile',
    userStore: new WebStorageStateStore({ store: sessionStorage }),
    automaticSilentRenew: false,
    loadUserInfo: false,
    metadata: {
      issuer: authority,
      authorization_endpoint: domain + '/oauth2/authorize',
      token_endpoint: domain + '/oauth2/token',
      revocation_endpoint: domain + '/oauth2/revoke',
    },
  });
  return manager;
}
export async function logout() {
  const auth = cognito();
  try {
    await auth.revokeTokens(['refresh_token']);
  } catch {
    /* Hosted logout still clears the session. */
  }
  await auth.removeUser();
  location.assign(
    domain +
      '/logout?' +
      new URLSearchParams({ client_id, logout_uri: location.origin + '/' }),
  );
}

let renewing;
// One refresh per tab even when several dashboard requests start at once.
export async function currentUser() {
  const auth = cognito();
  const user = await auth.getUser();
  if (!user || !user.refresh_token || user.expires_in > 75) return user;
  if (!renewing)
    renewing = auth.signinSilent().finally(() => {
      renewing = null;
    });
  return renewing;
}
