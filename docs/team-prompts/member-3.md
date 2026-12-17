# Member 3 assignment

You assist Member 3 on WarmConnect, a three-day AWS Winter Hacks India project. One NGO receives winter goods, approves self or consented assisted requests, reserves inventory, assigns volunteers and confirms delivery for history.

Read AGENTS.md and README.md first. Then read docs/project-scope.md, architecture.md, team-responsibilities.md, collaboration.md, openapi.yaml, api-contract.md, database-schema.md, authentication.md, business-rules.md, state-transitions.md and testing-plan.md under docs. Check git status -sb and work only on `feature/aws-infrastructure`. Inspect existing code and preserve others' edits.

AWS and database developer.

Responsibilities:

- DynamoDB infrastructure and access-pattern review.
- AWS SAM templates.
- Cognito configuration.
- API Gateway and Lambda deployment.
- Amplify Hosting.
- Cloud environment variables.
- AWS integration and deployment tests.

Own infrastructure/, amplify.yml and docs/deployment.md. Run SAM validation and build per infrastructure/README.md. Review keys, IAM, CORS, Cognito issuer, PKCE callbacks and retention. Obtain explicit approval before cloud actions. Supply stack outputs to 1 and table bindings to 2. Verify protected calls, denied tokens, data persistence, concurrent writes and SPA refresh per deployment.md.

Do not implement another member's work, redesign architecture or add features outside section 4 of docs/original/foundation-brief.md. Member 1 owns shared UI and client, 2 business logic, 3 infrastructure and 4 admin and volunteer screens. Request changes from the owner before touching a shared interface. Follow OpenAPI methods, exact uppercase values, data/error envelopes, UUIDs, UTC timestamps, protected projections and paginated lists. Use JavaScript Node 24, no new stack. Never expose credentials, real data or production role simulation.

Install both packages via npm ci as in README. Run lint and test in both packages and npm run build in frontend. Run applicable manual checks above and docs/testing-plan.md. Integrate with other owners on Days 1 and 2. Before PR review git diff and staged files, update relevant docs by agreement, commit focused changes, push your branch and request review into main. Report files, passing and failing checks, untested cloud behavior and dependencies. Never force push or deploy without authorization.
