import { project } from './routes/projection.js';
import routes from './routes/routes.json' with { type: 'json' };
import { actions } from './routes/index.js';
import { profile } from './database/index.js';
import { authorize } from './middleware/auth.js';
import { parse } from './validation/index.js';
import { response, fail } from './utils/http.js';
export const createHandler =
  (load = profile) =>
  async (event) => {
    try {
      const method = event.requestContext?.http?.method;
      const path = event.rawPath;
      const route = routes.find(
        (r) =>
          method === r.method &&
          new RegExp('^' + r.path.replace('{id}', '([^/]+)') + '$').test(path),
      );
      if (!route) fail(404, 'Unknown route');
      const input = parse(
        event,
        route,
        route.path.includes('{id}') ? path.split('/')[2] : undefined,
      );
      if (route.name === 'health')
        return response(200, { data: { status: 'ok' } });
      const actor = await authorize(event, route, load);
      const data = await actions[route.name]({
        ...input,
        actor,
        key: event.headers?.['idempotency-key'],
      });
      return response(route.code, { data: project(route, data) });
    } catch (e) {
      if (
        e.status &&
        e.code &&
        e instanceof Error &&
        [400, 401, 403, 404, 409].includes(e.status)
      )
        return response(e.status, {
          error: { code: e.code, message: e.message },
        });
      console.error('Request failed', event.requestContext?.requestId, e.name);
      return response(500, {
        error: { code: 'INTERNAL', message: 'Unexpected server error' },
      });
    }
  };
const run = createHandler();
export async function handler(event) {
  const start = Date.now();
  const result = await run(event);
  if (process.env.AWS_LAMBDA_FUNCTION_NAME)
    console.info({
      requestId: event.requestContext?.requestId,
      status: result.statusCode,
      durationMs: Date.now() - start,
    });
  return result;
}
