// Dedicated static demo artifact. The ordinary production build cannot enable it at runtime.
export const teamDemo = import.meta.env.MODE === 'team-demo';
export const mockMode =
  teamDemo ||
  (import.meta.env.DEV &&
    import.meta.env.VITE_API_MODE === 'mock' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));
export function createClient(session) {
  return async (path, { method = 'GET', body, signal, key } = {}) => {
    if (!/^\/[a-z]+(?:\/[\w-]+)*(?:\?.*)?$/.test(path))
      throw Error('Invalid API path');
    if (mockMode)
      return session.mock(path, { method, body, key }, session.profile);
    const base = import.meta.env.VITE_API_BASE_URL;
    if (!base || (import.meta.env.PROD && !base.startsWith('https://')))
      throw Error('API URL is missing');
    const token = await session.accessToken();
    const res = await fetch(base + path, {
      signal,
      cache: 'no-store',
      redirect: 'error',
      method,
      headers: {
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
      if (res.status === 401) session.expire();
      const error = payload.error ?? {
        code: 'HTTP_ERROR',
        message: payload.message || 'Request failed',
      };
      throw Object.assign(Error(error.message), { status: res.status, error });
    }
    return payload;
  };
}
