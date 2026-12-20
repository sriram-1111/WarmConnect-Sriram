// Dedicated static demo artifact. The ordinary production build cannot enable it at runtime.
export const teamDemo = import.meta.env.MODE === 'team-demo';
export const localDb =
  import.meta.env.DEV &&
  import.meta.env.VITE_API_MODE === 'local-db' &&
  location.hostname === '127.0.0.1';
export const mockMode =
  localDb ||
  teamDemo ||
  (import.meta.env.DEV &&
    import.meta.env.VITE_API_MODE === 'mock' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));
export function createClient(session) {
  return async (path, { method = 'GET', body, signal, key } = {}) => {
    if (!/^\/[a-z]+(?:\/[\w-]+)*(?:\?.*)?$/.test(path))
      throw Error('Invalid API path');
    if (mockMode && !localDb)
      return session.mock(path, { method, body, key }, session.profile);
    const base = localDb ? '/__local' : import.meta.env.VITE_API_BASE_URL;
    if (!base || (import.meta.env.PROD && !base.startsWith('https://')))
      throw Error('API URL is missing');
    const token = localDb ? null : await session.accessToken();
    const res = await fetch(base + path, {
      signal,
      cache: 'no-store',
      redirect: 'error',
      method,
      headers: {
        ...(localDb ? { 'X-Demo-Role': session.profile?.role ?? '' } : {}),
        ...(key ? { 'Idempotency-Key': key } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => {
      throw Error('Unexpected API response. Check your connection and retry.');
    });
    if (!res.ok) {
      if (!localDb && res.status === 401) session.expire();
      const error = payload.error ?? {
        code: 'HTTP_ERROR',
        message: payload.message || 'Request failed',
      };
      throw Object.assign(Error(error.message), { status: res.status, error });
    }
    return payload;
  };
}
