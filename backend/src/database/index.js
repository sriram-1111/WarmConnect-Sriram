import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
export const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
export function table(name) {
  const value = process.env[name.toUpperCase() + '_TABLE'];
  if (!value) throw Error('Missing table configuration');
  return value;
}
export async function profile(userId) {
  return (
    await db.send(
      new GetCommand({
        TableName: table('profiles'),
        Key: { userId },
        ConsistentRead: true,
      }),
    )
  ).Item;
}
