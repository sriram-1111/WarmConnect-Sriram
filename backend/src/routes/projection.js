// Only these contract fields may leave the Lambda, even if an operator adds private attributes.
import fields from './fields.json' with { type: 'json' };
export function project(route, data) {
  const keys = fields[route.name];
  const pick = (row) =>
    Object.fromEntries(
      keys.filter((k) => Object.hasOwn(row, k)).map((k) => [k, row[k]]),
    );
  return route.list
    ? {
        items: data.items.map(pick),
        ...(data.nextCursor ? { nextCursor: data.nextCursor } : {}),
      }
    : pick(data);
}
