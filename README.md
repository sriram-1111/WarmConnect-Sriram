# WarmConnect V2

[Three-minute AWS tooling demo (MP4)](https://raw.githubusercontent.com/sriram-1111/WarmConnect-Sriram/main/docs/WarmConnect-3min.mp4) · [Short demo (2:07)](https://raw.githubusercontent.com/sriram-1111/WarmConnect-Sriram/main/docs/WarmConnect-demo.mp4) · [Read the hackathon write-up](docs/submission.md) · [Run with DynamoDB Local](#run-the-lambda-handler-with-dynamodb-local)

**Connecting Kindness, Delivering Warmth.** Independent AWS Winter Hacks India implementation by Sriram.

A pledge of twenty blankets does not mean twenty blankets are ready to hand out. Winter relief teams need to distinguish pledged items, physical stock, outstanding demand and confirmed deliveries. WarmConnect ties each stage to a person, a quantity and a timestamp. A volunteer can request aid with consent for someone who has no account or phone.

![WarmConnect landing page in local demo mode](docs/screenshots/home.jpg)
![Operations dashboard with verified supply and demand](docs/screenshots/overview.jpg)

[Request queue](docs/screenshots/operations.jpg)

[Donor](docs/screenshots/donor.jpg) · [Mobile volunteer](docs/screenshots/mobile.jpg) · [Recipient](docs/screenshots/recipient.jpg) · [History](docs/screenshots/history.jpg). These are actual local screenshots using synthetic records. The landing photo is an AI-generated illustration.

## Team demo on Vercel

Vercel builds a separate synthetic site. The included vercel.json files support both the repository root and frontend as the project root. No AWS settings are needed. Check for **Team demo · Synthetic data only**, then choose **Log in** and a sample profile. Anyone with access can try all four roles. Use fictional information only. Each tab has independent records that survive refresh. Sign out and switch roles in the same tab to continue a workflow. Start empty clears the tab’s data and Reset data restores examples.

For a local preview run `npm run build:demo --prefix frontend` then `cd frontend` and `npx vite preview --outDir dist-demo --port 5186`. The ordinary production build and Amplify continue to use Cognito and the real API. The Vercel demo does not demonstrate real AWS usage.

## Features

- Donors offer blankets, sweaters or jackets and track physical receipt and reservation progress.
- Recipients see approval, rejection reasons, reserved units and verified delivery totals.
- Authorized volunteers submit assisted requests with consent, accept assignments and report handoffs.
- NGO administrators receive lots, prioritize requests, allocate from matching lots, assign volunteers, confirm deliveries and review distribution history. Search, sorting and counters use the signed-in user's data.

## Technical differentiators

**Explainable allocation.** Staff see eligible requests in urgency and approval order. The preview subtracts earlier proposals from its working balance. No allocation happens until an administrator reviews it. The server checks actual stock again. A shortage never causes automatic rejection.

**Verified impact.** Each administrator confirmation updates the assignment, allocation, donor lot and recipient request in a single conditional transaction. A lost response can be retried without doubling the count. Role-scoped activity, timelines and search draw on authorized records. Staff can print or export category totals without names or locations.

**Measured performance.** Lighthouse on the local production landing page scored 99 performance and 100 accessibility. See [measurement conditions and test evidence](docs/verification-v2.md).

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

## Run the Lambda handler with DynamoDB Local

Start Docker Desktop with Linux containers (or Docker Engine on Linux). With Node 24 or 25 and npm installed, run from the repository root:

```sh
npm run dev:db
```

Open http://127.0.0.1:5178 and choose Log in. The first run downloads Amazon's DynamoDB Local 3.3.2 image. Keep ports 5178 and 8027 free. No AWS login, Java installation or Maven setup is needed.

The four fictional profiles share five in-memory tables. Create a donation in one tab, then log in as NGO ADMIN in a second tab to receive it. Refresh to see changes. Ctrl+C stops the server and removes the container. Restarting clears all records.

This demo invokes the real Node.js handler through local Vite middleware. The middleware simulates API Gateway and Cognito claims using sample roles. Anyone on the machine can select any demo role. Use fictional data only and keep both ports local. This is a rehearsal and provides no evidence of a live AWS deployment. The production build uses Cognito and the Vercel demo still uses browser storage.

For a browser check on a newly started database, run the following in a second Bash terminal with Python Playwright and Chromium installed:

```sh
LOCAL_ORIGIN=http://127.0.0.1:5178 DEMO_LABEL='DynamoDB Local' python frontend/tests/browser.py
```

## Run locally

Use Node.js 24.22.3, Git and npm. From a fresh clone in Bash run

```sh
git clone https://github.com/sriram-1111/WarmConnect-Sriram.git
cd WarmConnect-Sriram
npm run dev
```

The root command installs missing packages and starts the local demo on http://localhost:5178 in PowerShell or Git Bash. No AWS access is needed. Open the local Vite address. Use Start empty for the judge scenario, or log in as a sample profile. Sign out and switch profiles in the same tab. Reload preserves the sample store. Reset data restores fixtures. Use synthetic information only. Run `npm start --prefix backend` separately to check public health on port 3000. The mock adapter runs independently of that server.

## Configuration and release

- `frontend/src` holds pages, shared controls, Fetch and Cognito adapters, and development-only fixtures. VITE_API_MODE=mock works on local development loopback only. For AWS set it to real and provide VITE_API_BASE_URL, VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_CLIENT_ID, VITE_COGNITO_DOMAIN and VITE_AUTH_REDIRECT_URL from the deployment. Vite values are public.
- `backend/src` contains the handler, validation, middleware, domain modules and data access. SAM injects PROFILES_TABLE, DONATIONS_TABLE, REQUESTS_TABLE, ALLOCATIONS_TABLE and ASSIGNMENTS_TABLE. Lambda provides region and role credentials.
- `infrastructure/` contains SAM, DynamoDB Local and release scripts. `amplify.yml` builds the SPA. After account and cost approval connect only the independent repo to Amplify, set the variables in the [deployment guide](docs/deployment.md), run `bash infrastructure/scripts/deploy.sh`, run the guarded hosting script described in the guide and verify using `bash infrastructure/scripts/smoke.sh`.
- `docs/` holds [setup](docs/development-setup.md), [verification](docs/testing-plan.md), [status](docs/status.md), [submission checklist](docs/submission.md) and [three- and five-minute scripts](docs/demo-plan.md).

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

One NGO, one category per request and one volunteer per allocation. Dashboard scans suit small datasets. Use Refresh for concurrent changes. There is no cancellation or reassignment. Confirmation records an admin's attestation. Valid refresh tokens renew sessions. Expired or revoked sessions require login. Reports pause if any source exceeds its bounded data window. A live AWS deployment has not been verified. No production readiness claim is made.

Built by Sriram with OpenAI Codex for engineering and testing, and OpenAI image generation for the landing visual. DM Sans and Newsreader are bundled locally via Fontsource under their SIL Open Font Licenses. Based on the shared WarmConnect foundation at commit 73d7599. Original Git history and [source brief](docs/original/foundation-brief.md) are retained for attribution. Historical team instructions do not govern this independent edition.
