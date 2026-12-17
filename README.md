# WarmConnect

Connecting Kindness, Delivering Warmth.

AWS Winter Hacks India · One NGO coordinating winter donations, assisted requests and verified delivery.

**Starter repository.** The seven screens include read-only dashboard previews. Local demo identities and data reset on reload. Lambda serves health and reads existing verified profiles. Other domain actions are 501 stubs. Cognito integration, database writes, AWS deployment and live testing remain team work.

## Start locally

Install Node 24.22.3 and npm, then run from the repository root in Bash on a fresh clone.

```sh
npm ci --prefix frontend
npm ci --prefix backend
cp frontend/.env.example frontend/.env.local
npm run dev --prefix frontend
```

Open the Vite address and choose **Log in** to explore each demo role. In another terminal run `npm start --prefix backend` and check `curl -fsS http://localhost:3000/health`.

Start with [team assignments](docs/team-responsibilities.md), [Git workflow](docs/collaboration.md) and your [agent prompt](docs/team-prompts). See [setup](docs/development-setup.md), [scope](docs/project-scope.md), [architecture](docs/architecture.md), [API](docs/api-contract.md), [OpenAPI](docs/openapi.yaml), [tests](docs/testing-plan.md), [deployment](docs/deployment.md) and [demo](docs/demo-plan.md).
