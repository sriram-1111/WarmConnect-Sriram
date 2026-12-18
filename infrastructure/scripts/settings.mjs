export function publicSettings(list) {
  const outputs = Object.fromEntries(
    list.map((x) => [x.OutputKey, x.OutputValue]),
  );
  const keys = {
    API_BASE_URL: 'ApiBaseUrl',
    COGNITO_USER_POOL_ID: 'UserPoolId',
    COGNITO_CLIENT_ID: 'ClientId',
    COGNITO_DOMAIN: 'CognitoDomain',
    AUTH_REDIRECT_URL: 'RedirectUrl',
  };
  const settings = { VITE_API_MODE: 'real' };
  for (const [key, output] of Object.entries(keys)) {
    if (!outputs[output]) throw Error('Missing stack output ' + output);
    settings['VITE_' + key] = outputs[output];
  }
  return settings;
}
