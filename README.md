# WarmConnect
**Connecting Kindness, Delivering Warmth.** Independent AWS Winter Hacks India implementation by Sriram.

A pledge of twenty blankets does not mean twenty blankets are ready to hand out. Winter relief teams need to distinguish pledged items, physical stock, outstanding demand and confirmed deliveries. WarmConnect ties each stage to a person, a quantity and a timestamp. A volunteer can request aid with consent for someone who has no account or phone.

![WarmConnect landing page in local demo mode](docs/screenshots/home.jpg)
![NGO reviewing requests in local demo mode](docs/screenshots/operations.jpg)

[Donor](docs/screenshots/donor.jpg) · [Mobile volunteer](docs/screenshots/mobile.jpg) · [Recipient](docs/screenshots/recipient.jpg) · [History](docs/screenshots/history.jpg). These are actual local screenshots using synthetic records. The landing photo is an AI-generated illustration.

## Features

- Donors offer blankets, sweaters or jackets and track physical receipt and reservation progress.
- Recipients see approval, rejection reasons, reserved units and verified delivery totals.
- Authorized volunteers submit assisted requests with consent, accept assignments and report handoffs.
- NGO administrators receive lots, prioritize requests, allocate from matching lots, assign volunteers, confirm deliveries and review distribution history. Search, sorting and counters use the signed-in user's data.

## Architecture

```mermaid
flowchart LR
  Hosting[Amplify Hosting] --> UI[React / Vite / Tailwind]
  UI <-->|Code + PKCE| Pool[Cognito]
  UI -->|Access token| API[API Gateway HTTP API]
  Pool -->|Issuer| API
  API -->|Verified subject| Fn[Node.js Lambda]
  Fn -->|AWS SDK v3| DB[(DynamoDB)]
  Fn --> Logs[CloudWatch]
```

Public onboarding allows DONOR and RECIPIENT only. Operators grant VOLUNTEER and NGO_ADMIN via trusted profiles. Every protected request loads the current profile, checks account status and role and applies ownership rules. See [authentication](docs/authentication.md).

The five tables hold profiles, donations, requests, allocations and assignments. Receipt is conditional. A reservation transaction replaces two version-checked rows and inserts one unique allocation. It checks both observed balances and statuses. A separate transaction confirms the assignment and allocation and advances the request's delivered count exactly once. Read [rules](docs/business-rules.md), [schema](docs/database-schema.md) and [19-route contract](docs/openapi.yaml).

## Run locally

Use Node.js 24.22.3, Git and npm. From a fresh clone in Bash run

```sh
git clone https://github.com/sriram-1111/WarmConnect-Sriram.git
cd WarmConnect-Sriram
npm ci --prefix frontend
npm ci --prefix backend
cp frontend/.env.example frontend/.env.local
npm run dev --prefix frontend -- --port 5178 --strictPort
```

Open the local Vite address. Log in as a sample profile. Sign out and switch profiles in the same tab. Reload preserves the sample store. Reset data restores fixtures. Use synthetic information only. Run `npm start --prefix backend` separately to check public health on port 3000. The mock adapter runs independently of that server.

## Configuration and release

- `frontend/src` holds pages, shared controls, Fetch and Cognito adapters, and development-only fixtures. VITE_API_MODE=mock works on local development loopback only. For AWS set it to real and provide VITE_API_BASE_URL, VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_CLIENT_ID, VITE_COGNITO_DOMAIN and VITE_AUTH_REDIRECT_URL from the deployment. Vite values are public.
- `backend/src` contains the handler, validation, middleware, domain modules and data access. SAM injects PROFILES_TABLE, DONATIONS_TABLE, REQUESTS_TABLE, ALLOCATIONS_TABLE and ASSIGNMENTS_TABLE. Lambda provides region and role credentials.
- `infrastructure/` contains SAM, DynamoDB Local and release scripts. `amplify.yml` builds the SPA. After account and cost approval connect only the independent repo to Amplify, set the variables in the [deployment guide](docs/deployment.md), run `bash infrastructure/scripts/deploy.sh`, apply its public outputs and verify using `bash infrastructure/scripts/smoke.sh`.
- `docs/` holds [setup](docs/development-setup.md), [verification](docs/testing-plan.md), [status](docs/status.md), [submission checklist](docs/submission.md) and [video script](docs/demo-plan.md).

## Verification

```sh
npm run lint --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
npm run lint --prefix backend
npm test --prefix backend
bash infrastructure/scripts/check.sh
```

The last step requires SAM CLI. For transaction coverage run DynamoDB Local and enable DYNAMO_LOCAL=1 per the [testing guide](docs/testing-plan.md). GitHub Actions includes the local race test. The live test requires an explicitly authorized sandbox.

## Limitations and credits

One NGO, one category per request and one volunteer per allocation. Dashboard scans suit small datasets. Use Refresh for concurrent changes. There is no cancellation or reassignment. Confirmation records an admin's attestation. Session expiry requires login. A live AWS deployment has not been verified. No production readiness claim is made.

Built by Sriram with OpenAI Codex for engineering and testing, and OpenAI image generation for the landing visual. Based on the shared WarmConnect foundation at commit 73d7599. Original Git history and [source brief](docs/original/foundation-brief.md) are retained for attribution. Historical team instructions do not govern this independent edition.
