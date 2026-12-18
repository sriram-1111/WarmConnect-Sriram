import test from 'node:test';
import assert from 'node:assert/strict';
import { config, validateApp } from './preflight.mjs';
import { publicSettings } from './settings.mjs';
test('deployment needs explicit budget, region, account, independent origin and repository', () => {
  const vars = {
    AWS_REGION: 'ap-south-1',
    SOLO_ACCOUNT: '000000000000',
    HOSTED_ORIGIN: 'https://main.sample.amplifyapp.com',
    APPROVED_BUDGET_USD: '1',
  };
  for (const key in vars)
    assert.throws(() => config({ ...vars, [key]: undefined }));
  const c = config(vars);
  const app = {
    name: 'WarmConnect-Sriram',
    defaultDomain: 'sample.amplifyapp.com',
    repository: 'https://github.com/sriram-1111/WarmConnect-Sriram',
  };
  validateApp(app, c);
  assert.throws(() =>
    validateApp(
      { ...app, repository: 'https://github.com/sriram-1111/WarmConnect' },
      c,
    ),
  );
});
test('output allowlist drops unexpected settings', () => {
  const rows = [
    'ApiBaseUrl',
    'UserPoolId',
    'ClientId',
    'CognitoDomain',
    'RedirectUrl',
    'Unknown',
  ].map((OutputKey) => ({ OutputKey, OutputValue: OutputKey }));
  assert.equal(Object.keys(publicSettings(rows)).length, 6);
  assert.ok(!Object.values(publicSettings(rows)).includes('Unknown'));
  assert.throws(() => publicSettings([]));
});
