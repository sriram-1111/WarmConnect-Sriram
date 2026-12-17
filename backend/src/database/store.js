import {
  GetCommand,
  ScanCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { db, table } from './index.js';
import { fail } from '../utils/http.js';
import { validId } from '../validation/index.js';
const keys = {
  profiles: 'userId',
  donations: 'donationId',
  requests: 'requestId',
  allocations: 'allocationId',
  assignments: 'allocationId',
};
const key = (name, id) => ({ [keys[name]]: id });
export const now = () => new Date().toISOString();
export const check = (
  condition,
  message = 'Record changed. Refresh and try again.',
) => {
  if (!condition) fail(409, message);
};
export async function get(name, id) {
  const result = await db.send(
    new GetCommand({
      TableName: table(name),
      Key: key(name, id),
      ConsistentRead: true,
    }),
  );
  if (!result.Item) fail(404, 'Record not found');
  return result.Item;
}
// All identifiers below are internal constants. Never interpolate user input into expressions.
function equals(fields) {
  const names = {},
    values = {};
  const clauses = Object.entries(fields).map(([field, value], i) => {
    names['#f' + i] = field;
    values[':v' + i] = value;
    return '#f' + i + ' = :v' + i;
  });
  return {
    ConditionExpression: clauses.join(' AND '),
    ExpressionAttributeNames: names,
    ExpressionAttributeValues: values,
  };
}
export function put(name, Item, expected) {
  const rule = expected
    ? equals(expected)
    : { ConditionExpression: 'attribute_not_exists(' + keys[name] + ')' };
  return { Put: { TableName: table(name), Item, ...rule } };
}
export function guard(name, id, expected) {
  return {
    ConditionCheck: {
      TableName: table(name),
      Key: key(name, id),
      ...equals(expected),
    },
  };
}
export async function commit(...TransactItems) {
  try {
    await db.send(new TransactWriteCommand({ TransactItems }));
  } catch (error) {
    if (
      error.name === 'TransactionConflictException' ||
      (error.name === 'TransactionCanceledException' &&
        error.CancellationReasons?.some((r) =>
          ['ConditionalCheckFailed', 'TransactionConflict'].includes(r.Code),
        ))
    )
      fail(409, 'Already processed or changed. Refresh to check the result.');
    throw error;
  }
  return TransactItems[0].Put.Item;
}
export async function page(name, query, filters = {}, project = (x) => x) {
  const options = {
    TableName: table(name),
    Limit: Number(query.limit ?? 20),
    ConsistentRead: true,
  };
  if (query.cursor) {
    try {
      const raw = Buffer.from(query.cursor, 'base64url');
      const payload = JSON.parse(raw);
      const id = payload[keys[name]];
      if (
        raw.toString('base64url') !== query.cursor ||
        Object.keys(payload).length !== 1 ||
        !validId(id)
      )
        throw Error();
      options.ExclusiveStartKey = key(name, id);
    } catch {
      fail(400, 'Invalid cursor');
    }
  }
  if (Object.keys(filters).length) {
    const { ConditionExpression, ...attrs } = equals(filters);
    Object.assign(options, attrs, { FilterExpression: ConditionExpression });
  }
  const { Items, LastEvaluatedKey } = await db.send(new ScanCommand(options));
  const items = (await Promise.all(Items.map(project))).filter(Boolean);
  return {
    items,
    ...(LastEvaluatedKey
      ? {
          nextCursor: Buffer.from(JSON.stringify(LastEvaluatedKey)).toString(
            'base64url',
          ),
        }
      : {}),
  };
}
export const scope = (actor, field) =>
  actor.role === 'NGO_ADMIN' ? {} : { [field]: actor.userId };
