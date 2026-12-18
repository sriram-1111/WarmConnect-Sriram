import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
export function config(env = process.env) {
  const {
    SOLO_ACCOUNT: account,
    AWS_REGION: region,
    HOSTED_ORIGIN: origin,
    APPROVED_BUDGET_USD: budget,
  } = env;
  if (
    !/^\d{12}$/.test(account || '') ||
    !/^\w+-[a-z]+-\d+$/.test(region || '') ||
    !/^https:\/\/main\.[a-z0-9]+\.amplifyapp\.com$/.test(origin || '') ||
    !/^\d+(\.\d{1,2})?$/.test(budget || '')
  )
    throw Error(
      'Set approved SOLO_ACCOUNT, AWS_REGION, HOSTED_ORIGIN (main Amplify branch) and APPROVED_BUDGET_USD.',
    );
  return {
    account,
    region,
    origin,
    budget,
    appId: new URL(origin).hostname.split('.')[1],
    stack: 'warmconnect-sriram-' + account,
  };
}
export function aws(...args) {
  const result = execFileSync(
    'aws',
    [
      ...args,
      '--region',
      config().region,
      '--output',
      'json',
      '--no-cli-pager',
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  return result.trim() ? JSON.parse(result) : {};
}
export function validateApp(app, c) {
  if (
    app.name !== 'WarmConnect-Sriram' ||
    app.repository?.replace(/\.git$/, '') !==
      'https://github.com/sriram-1111/WarmConnect-Sriram' ||
    'https://main.' + app.defaultDomain !== c.origin
  )
    throw Error('Wrong Amplify origin, app name or repository');
}
export function preflight(allowNew = false) {
  const c = config();
  if (aws('sts', 'get-caller-identity').Account !== c.account)
    throw Error('Unexpected AWS account');
  const { app } = aws('amplify', 'get-app', '--app-id', c.appId);
  validateApp(app, c);
  const { branch } = aws(
    'amplify',
    'get-branch',
    '--app-id',
    c.appId,
    '--branch-name',
    'main',
  );
  let stack;
  try {
    stack = aws('cloudformation', 'describe-stacks', '--stack-name', c.stack)
      .Stacks[0];
  } catch (e) {
    if (!allowNew || !e.stderr?.includes('does not exist')) throw e;
  }
  if (
    stack &&
    (!stack.Tags?.some(
      (t) => t.Key === 'Project' && t.Value === 'WarmConnect-Sriram',
    ) ||
      stack.Parameters?.find((p) => p.ParameterKey === 'HostedOrigin')
        ?.ParameterValue !== c.origin)
  )
    throw Error('Stack ownership or origin mismatch');
  console.log(
    'Verified independent target',
    c.stack,
    c.region,
    c.origin,
    'approved budget USD',
    c.budget,
    '(not a spending cap)',
  );
  return { c, app, branch, stack };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    preflight(true);
  } catch (e) {
    console.error(
      e.status
        ? 'AWS check failed. Verify CLI v2, SSO session and read permissions.'
        : e.message,
    );
    process.exitCode = 1;
  }
}
