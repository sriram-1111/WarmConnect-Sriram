import Ajv from 'ajv';
import formats from 'ajv-formats';
import { fail } from '../utils/http.js';
const ajv = formats(new Ajv());
export const validId = ajv.compile({ type: 'string', format: 'uuid' });
export function parse(event, route, id) {
  let body;
  if (event.body) {
    try {
      body = JSON.parse(
        event.isBase64Encoded
          ? Buffer.from(event.body, 'base64').toString()
          : event.body,
      );
    } catch {
      fail(400, 'Invalid JSON');
    }
  }
  const query = event.queryStringParameters ?? {};
  if (
    (id && !validId(id)) ||
    (route.schema ? !ajv.validate(route.schema, body) : body !== undefined) ||
    Object.keys(query).some(
      (k) => !route.list || !['limit', 'cursor'].includes(k),
    ) ||
    (query.limit !== undefined && !/^([1-9]|[1-4]\d|50)$/.test(query.limit)) ||
    query.cursor === ''
  )
    fail(400, 'Invalid input');
  if (body)
    for (const key of Object.keys(body))
      if (typeof body[key] === 'string') body[key] = body[key].trim();
  return { body, id, query };
}
export const positive = (n) => Number.isSafeInteger(n) && n > 0 && n <= 1000000;
