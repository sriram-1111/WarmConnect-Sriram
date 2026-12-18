// Opt-in synthetic records via the same authenticated API used by the SPA.
import { preflight } from './preflight.mjs';
import { publicSettings } from './settings.mjs';
async function seed() {
  const { stack, c } = preflight();
  const { VITE_API_BASE_URL: base } = publicSettings(stack.Outputs);
  if (
    !/^https:\/\/[a-z0-9]+\.execute-api\.[a-z0-9-]+\.amazonaws\.com$/.test(
      base,
    ) ||
    !base.includes('.' + c.region + '.')
  )
    throw Error('Unexpected gateway');
  const client = (role) => async (path, body, key) => {
    const token = process.env['SOLO_TEST_' + role];
    if (!token)
      throw Error(
        'Supply the ' + role + ' test session via your secure local runner',
      );
    const result = await fetch(base + path, {
      redirect: 'error',
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + token,
        'content-type': 'application/json',
        ...(key ? { 'Idempotency-Key': key } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!result.ok && !(key && result.status === 409))
      throw Error('Check test session and API status ' + result.status);
    return (await result.json()).data;
  };
  const donor = client('DONOR'),
    recipient = client('RECIPIENT'),
    volunteer = client('VOLUNTEER');
  for (const [fn, role] of [
    [donor, 'DONOR'],
    [recipient, 'RECIPIENT'],
    [volunteer, 'VOLUNTEER'],
  ]) {
    if ((await fn('/me')).role !== role) throw Error('Wrong role for ' + role);
  }
  if (!process.argv.includes('--apply')) {
    console.log(
      'Sessions verified. Supply --apply to create three synthetic submissions.',
    );
    return;
  }
  const category = 'BLANKET';
  await donor(
    '/donations',
    {
      category,
      itemName: 'Mountain blankets',
      quantity: 10,
      condition: 'GOOD',
      collectionLocation: 'Hill depot',
    },
    '037c031a-dd48-42b2-b397-67becae57334',
  );
  await recipient(
    '/requests',
    {
      category,
      quantity: 7,
      urgency: 'HIGH',
      location: 'River shelter',
      requestType: 'SELF',
    },
    'f085188f-0d5b-4b4a-b836-2aa6fde2288d',
  );
  await volunteer(
    '/requests',
    {
      category,
      quantity: 4,
      urgency: 'MEDIUM',
      location: 'Pine shelter',
      beneficiaryReference: 'Sample 42',
      beneficiaryConsent: true,
      requestType: 'VOLUNTEER_ASSISTED',
    },
    '0026d675-353e-4e63-8c9d-e12a03b1408f',
  );
  console.log(
    'Submitted demo records or detected existing keys. Verify in the staff dashboard before receipt and approval.',
  );
}
seed().catch((e) => {
  console.error(e.status ? 'Check AWS access' : e.message);
  process.exitCode = 1;
});
