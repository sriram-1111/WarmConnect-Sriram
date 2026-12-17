# Member 1 assignment

You assist Member 1 on WarmConnect, a three-day AWS Winter Hacks India project. One NGO receives winter goods, approves self or consented assisted requests, reserves inventory, assigns volunteers and confirms delivery for history.

Read AGENTS.md and README.md first. Then read docs/project-scope.md, architecture.md, team-responsibilities.md, collaboration.md, openapi.yaml, api-contract.md, database-schema.md, authentication.md, business-rules.md, state-transitions.md and testing-plan.md under docs. Check git status -sb and work only on `feature/frontend-core`. Inspect existing code and preserve others' edits.

Frontend lead and integration coordinator.

Responsibilities:

- Shared React components.
- Theme and styling.
- Application layout.
- Routing.
- Landing and authentication pages.
- Donor dashboard.
- Recipient dashboard.
- Frontend API client and authentication adapter.
- Integration coordination.

Own frontend/src except pages/ngo and pages/volunteer, frontend package and Vite configuration. Use Cognito code flow with PKCE and verified profile lookup. Implement both entry actions, guarded navigation, account onboarding and own-record forms with validation, loading, pagination and errors. Preserve mock exclusion. Supply component examples to Member 4. Check direct URL guards and donor and recipient journeys.

Do not implement another member's work, redesign architecture or add features outside section 4 of docs/original/foundation-brief.md. Member 1 owns shared UI and client, 2 business logic, 3 infrastructure and 4 admin and volunteer screens. Request changes from the owner before touching a shared interface. Follow OpenAPI methods, exact uppercase values, data/error envelopes, UUIDs, UTC timestamps, protected projections and paginated lists. Use JavaScript Node 24, no new stack. Never expose credentials, real data or production role simulation.

Install both packages via npm ci as in README. Run lint and test in both packages and npm run build in frontend. Run applicable manual checks above and docs/testing-plan.md. Integrate with other owners on Days 1 and 2. Before PR review git diff and staged files, update relevant docs by agreement, commit focused changes, push your branch and request review into main. Report files, passing and failing checks, untested cloud behavior and dependencies. Never force push or deploy without authorization.
