import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const database = process.argv.includes('--db');
const major = process.versions.node.split('.')[0];
if (major !== '24' && !(database && major === '25')) {
  console.error('Use Node.js 24.22.3 (see .nvmrc).');
  process.exit(1);
}
for (const folder of ['frontend', 'backend']) {
  if (!existsSync(folder + '/node_modules/.package-lock.json')) {
    const { status } = spawnSync(
      process.execPath,
      [process.env.npm_execpath, 'ci', '--prefix', folder],
      { stdio: 'inherit' },
    );
    if (status !== 0) {
      console.error(
        'Could not install ' + folder + '. Check npm connectivity and retry.',
      );
      process.exit(1);
    }
  }
}
if (database) process.env.VITE_API_MODE = 'local-db';
process.chdir('frontend');
const { createServer, loadEnv } =
  await import('../frontend/node_modules/vite/dist/node/index.js');
if (!loadEnv('development', process.cwd()).VITE_API_MODE)
  process.env.VITE_API_MODE = 'mock';
try {
  const server = await createServer({
    plugins: database
      ? [await (await import('./local-db.mjs')).localDatabase()]
      : [],
    server: {
      host: database ? '127.0.0.1' : 'localhost',
      cors: false,
      port: 5178,
      strictPort: true,
    },
  });
  await server.listen();
  server.printUrls();
} catch (e) {
  console.error('Could not start WarmConnect:', e.message);
  process.exit(1);
}
