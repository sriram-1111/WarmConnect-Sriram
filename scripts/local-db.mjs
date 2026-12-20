import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { setTimeout as sleep } from 'node:timers/promises';
import fixtures from '../frontend/src/mocks/fixtures.json' with { type: 'json' };

const require = createRequire(
  new URL('../backend/package.json', import.meta.url),
);
const {
  CreateTableCommand,
  ListTablesCommand,
} = require('@aws-sdk/client-dynamodb');
const { PutCommand } = require('@aws-sdk/lib-dynamodb');

export async function localDatabase() {
  const image = 'amazon/dynamodb-local:3.3.2';
  console.log(
    'Starting DynamoDB Local. Docker may download the image on first use.',
  );
  const id = execFileSync(
    'docker',
    [
      'run',
      '--rm',
      '-d',
      '-p',
      '127.0.0.1:8027:8000',
      image,
      '-jar',
      'DynamoDBLocal.jar',
      '-inMemory',
      '-sharedDb',
      '-disableTelemetry',
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  ).trim();
  process.once('exit', () => {
    try {
      execFileSync('docker', ['rm', '-f', id], {
        stdio: 'ignore',
        timeout: 10000,
      });
    } catch {
      console.warn('Check docker ps for a leftover DynamoDB Local container.');
    }
  });
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, () => process.exit(0));

  // Set local credentials and endpoint before loading the Lambda's singleton client.
  for (const key of Object.keys(process.env))
    if (key.startsWith('AWS_')) delete process.env[key];
  Object.assign(process.env, {
    AWS_ENDPOINT_URL_DYNAMODB: 'http://127.0.0.1:8027',
    AWS_REGION: 'ap-south-1',
    AWS_ACCESS_KEY_ID: 'local',
    AWS_SECRET_ACCESS_KEY: 'local',
    AWS_IGNORE_CONFIGURED_ENDPOINT_URLS: 'false',
    AWS_EC2_METADATA_DISABLED: 'true',
    AWS_MAX_ATTEMPTS: '1',
  });
  const { db, table } = await import('../backend/src/database/index.js');
  const { handler } = await import('../backend/src/handler.js');
  for (let attempt = 0; ; attempt++) {
    try {
      await db.send(new ListTablesCommand({}));
      break;
    } catch (error) {
      if (attempt >= 60) throw error;
      await sleep(500);
    }
  }
  for (const [name, key] of Object.entries({
    profiles: 'userId',
    donations: 'donationId',
    requests: 'requestId',
    allocations: 'allocationId',
    assignments: 'allocationId',
  })) {
    process.env[name.toUpperCase() + '_TABLE'] = 'demo-' + name;
    await db.send(
      new CreateTableCommand({
        TableName: table(name),
        BillingMode: 'PAY_PER_REQUEST',
        AttributeDefinitions: [{ AttributeName: key, AttributeType: 'S' }],
        KeySchema: [{ AttributeName: key, KeyType: 'HASH' }],
      }),
    );
  }
  for (const Item of fixtures.profiles)
    await db.send(new PutCommand({ TableName: table('profiles'), Item }));

  return {
    name: 'warmconnect-local-db',
    configureServer(server) {
      server.middlewares.use('/__local', (req, res, next) => {
        handle(req, res).catch(next);
      });
      async function handle(req, res) {
        if (
          req.headers.host !== '127.0.0.1:5178' ||
          (req.headers.origin && req.headers.origin !== 'http://127.0.0.1:5178')
        )
          return res.writeHead(403).end();
        const actor = fixtures.profiles.find(
          (p) => p.role === req.headers['x-demo-role'],
        );
        const url = new URL(req.url, 'http://127.0.0.1');
        req.setEncoding('utf8');
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 65536) return res.writeHead(413).end();
        }
        const result = await handler({
          rawPath: url.pathname,
          headers: req.headers,
          body,
          queryStringParameters: Object.fromEntries(url.searchParams),
          requestContext: {
            http: { method: req.method },
            authorizer: actor && {
              jwt: { claims: { token_use: 'access', sub: actor.userId } },
            },
          },
        });
        res.writeHead(result.statusCode, result.headers).end(result.body);
      }
    },
  };
}
