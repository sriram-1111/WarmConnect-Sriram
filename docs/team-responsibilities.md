# Ownership and three-day checkpoints

| Member | Day 1 | Day 2 | Day 3 |
|---|---|---|---|
| 1 | Seven screens, PKCE, connect donor and self forms | Switch to real endpoints and integrate all dashboards | Fix blockers and finalize README, links and submission |
| 2 | Profiles, role checks, donation, request, approval and inventory APIs | Atomic reservations, assignments, confirmation and history | Race, retry and forbidden tests, critical fixes |
| 3 | Validate SAM and obtain deployment authorization, Cognito and API outputs | Deploy integrated stack and Amplify with approval, seed test accounts | Check persistence, access and architecture diagram |
| 4 | Admin review, inventory and assisted UI against mocks | Allocation, volunteer and history UI plus end-to-end run | Responsive QA, screenshots, recording and submission rehearsal |

Day 1 gate: 3 supplies outputs to 1 and 2. 1 supplies components to 4. Integrate a real login, submission and receipt by evening if AWS authorized. Record any blocked checks. Day 2 gate: 2 and 3 verify conditional writes, then 1 and 4 demonstrate one complete cloud delivery and one partial allocation. Day 3 gate: zero critical defects, four role checks, one passing race, mobile and desktop evidence, reviewed submission. Merge small PRs throughout each day.

## Member 1 · `feature/frontend-core`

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

Own frontend/src except pages/ngo and pages/volunteer, frontend package and Vite configuration. [Agent prompt](team-prompts/member-1.md)

## Member 2 · `feature/backend`

Backend developer.

Responsibilities:

- Backend modules.
- Authentication and authorization enforcement.
- Donation and request operations.
- NGO approval logic.
- Inventory and allocation transactions.
- Assignment and delivery business logic.
- Backend tests.

Own backend/src and backend/tests plus backend package and local runner. [Agent prompt](team-prompts/member-2.md)

## Member 3 · `feature/aws-infrastructure`

AWS and database developer.

Responsibilities:

- DynamoDB infrastructure and access-pattern review.
- AWS SAM templates.
- Cognito configuration.
- API Gateway and Lambda deployment.
- Amplify Hosting.
- Cloud environment variables.
- AWS integration and deployment tests.

Own infrastructure/, amplify.yml and docs/deployment.md. [Agent prompt](team-prompts/member-3.md)

## Member 4 · `feature/admin-volunteer-ui`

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

Own frontend/src/pages/ngo and frontend/src/pages/volunteer plus docs/testing-plan.md and docs/demo-plan.md. [Agent prompt](team-prompts/member-4.md)
