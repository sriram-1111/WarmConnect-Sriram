const errors = {
  400: 'INVALID_INPUT',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  501: 'NOT_IMPLEMENTED',
  500: 'INTERNAL',
};
export function fail(status, message) {
  throw Object.assign(new Error(message), { status, code: errors[status] });
}
export function pending() {
  fail(501, 'Domain operation not implemented');
}
export function response(statusCode, body) {
  return {
    statusCode,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}
