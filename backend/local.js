import { createServer } from 'node:http';
import { handler } from './src/handler.js';
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let body = '';
  for await (const chunk of req) body += chunk;
  const result = await handler({
    rawPath: url.pathname,
    body,
    queryStringParameters: Object.fromEntries(url.searchParams),
    requestContext: { http: { method: req.method } },
  });
  res.writeHead(result.statusCode, result.headers).end(result.body);
}).listen(3000, '127.0.0.1');
