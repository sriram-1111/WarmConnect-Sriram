import { aws, preflight } from './preflight.mjs';
import { publicSettings } from './settings.mjs';
import { setTimeout as wait } from 'node:timers/promises';
async function deploy() {
  const { app, branch, c, stack } = preflight();
  const settings = publicSettings(stack.Outputs);
  if (settings.VITE_AUTH_REDIRECT_URL !== c.origin + '/login')
    throw Error('Callback mismatch');
  const rules = [
    '/login',
    '/register',
    '/ngo',
    '/volunteer',
    '/recipient',
    '/donor',
  ].map((source) => ({ source, target: '/index.html', status: '200' }));
  const existing = app.customRules ?? [];
  const missing = rules.filter(
    (r) =>
      !existing.some(
        (old) =>
          old.source === r.source &&
          old.target === r.target &&
          old.status === r.status,
      ),
  );
  if (existing.length && missing.length)
    throw Error(
      'Existing routing differs. Review it in Amplify before applying any change.',
    );
  const current = branch.environmentVariables ?? {};
  if (Object.keys(current).some((key) => !(key in settings)))
    throw Error(
      'Existing unrelated branch settings detected. Set public values manually to preserve them.',
    );
  if (!process.argv.includes('--apply')) {
    console.log(
      'Dry run. Would set public main branch settings, add missing routes and release main.',
    );
    return;
  }
  if (missing.length)
    aws(
      'amplify',
      'update-app',
      '--app-id',
      c.appId,
      '--custom-rules',
      JSON.stringify(rules),
    );
  const flags = ['--app-id', c.appId, '--branch-name', 'main'];
  aws(
    'amplify',
    'update-branch',
    ...flags,
    '--environment-variables',
    JSON.stringify(settings),
  );
  const { jobSummary } = aws(
    'amplify',
    'start-job',
    ...flags,
    '--job-type',
    'RELEASE',
  );
  for (let i = 0; i < 100; i++) {
    const { job } = aws(
      'amplify',
      'get-job',
      ...flags,
      '--job-id',
      jobSummary.jobId,
    );
    if (job.summary.status === 'SUCCEED') {
      console.log('Amplify build succeeded. Run the smoke checks.');
      return;
    }
    if (['FAILED', 'CANCELLED'].includes(job.summary.status))
      throw Error('Amplify release failed. Review build logs.');
    await wait(12000);
  }
  throw Error('Check release status in Amplify. Polling limit reached.');
}
deploy().catch((e) => {
  console.error(
    e.status
      ? 'AWS operation failed. Review Amplify and temporary role permissions.'
      : e.message,
  );
  process.exitCode = 1;
});
