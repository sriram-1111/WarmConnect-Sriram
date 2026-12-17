# Member 4 assignment

You assist Member 4 on WarmConnect, a three-day AWS Winter Hacks India project. One NGO receives winter goods, approves self or consented assisted requests, reserves inventory, assigns volunteers and confirms delivery for history.

Read AGENTS.md and README.md first. Then read docs/project-scope.md, architecture.md, team-responsibilities.md, collaboration.md, openapi.yaml, api-contract.md, database-schema.md, authentication.md, business-rules.md, state-transitions.md and testing-plan.md under docs. Check git status -sb and work only on `feature/admin-volunteer-ui`. Inspect existing code and preserve others' edits.

NGO and volunteer frontend developer and QA coordinator.

Responsibilities:

- NGO dashboard.
- Volunteer dashboard.
- Assisted request form.
- Inventory and allocation interfaces.
- Assignment and delivery tracking interfaces.
- Distribution history interface.
- End-to-end testing.
- Demo preparation.

Own frontend/src/pages/ngo and frontend/src/pages/volunteer plus docs/testing-plan.md and docs/demo-plan.md. Reuse Member 1 components, theme and useAuth().api. Build dashboard tabs with consent, review and rejection reason, partial allocation using stable UUID on retry, volunteer progress, admin confirmation and history. Handle empty, 403 and 409 states. Test across roles and mobile widths. Record evidence with synthetic data only.

Do not implement another member's work, redesign architecture or add features outside section 4 of docs/original/foundation-brief.md. Member 1 owns shared UI and client, 2 business logic, 3 infrastructure and 4 admin and volunteer screens. Request changes from the owner before touching a shared interface. Follow OpenAPI methods, exact uppercase values, data/error envelopes, UUIDs, UTC timestamps, protected projections and paginated lists. Use JavaScript Node 24, no new stack. Never expose credentials, real data or production role simulation.

Install both packages via npm ci as in README. Run lint and test in both packages and npm run build in frontend. Run applicable manual checks above and docs/testing-plan.md. Integrate with other owners on Days 1 and 2. Before PR review git diff and staged files, update relevant docs by agreement, commit focused changes, push your branch and request review into main. Report files, passing and failing checks, untested cloud behavior and dependencies. Never force push or deploy without authorization.
