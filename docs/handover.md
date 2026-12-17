# WarmConnect foundation handover

The team remote is https://github.com/sriram-1111/WarmConnect (private). Clone this repository before starting development. The initial cloud checkout has a separate public origin for Amazon-WinterHacks. Never push the private work to that origin.

1. Owner invites teammates using [collaboration](collaboration.md). Each person clones the private repo and creates their own branch from [team assignments](team-responsibilities.md). Give your coding agent the matching document in team-prompts/.
2. Follow [README](../README.md) and [setup](development-setup.md). Explore Log in with all four roles. See [architecture](architecture.md) and [contract](api-contract.md) before integration.
3. Foundation verification included clean npm installs, both lints, 10 backend and contract checks and one mock workflow test passing, production bundle excluding fixtures, Lambda health via local HTTP, all four demo dashboards at 390 and 1366 pixels in Chromium, SAM lint validation and build. Restart Vite after reinstalling dependencies.
4. The live race test is skipped pending an authorized AWS fixture harness. Real sign-in, CRUD, transactions, frontend mutation flows, hosting and cloud verification remain open. See [deployment](deployment.md), [tests](testing-plan.md) and [demo](demo-plan.md). No AWS resources were created during setup. Only the foundation brief was supplied as source documentation.

## Initial tracked file inventory

README.md was updated. All other paths below were added. Dependency folders, build artifacts and local configuration are excluded.

```text
.editorconfig
.github/ISSUE_TEMPLATE/Bug.md
.github/ISSUE_TEMPLATE/Feature.md
.github/pull_request_template.md
.github/workflows/ci.yml
.gitignore
.nvmrc
.prettierrc
AGENTS.md
CLAUDE.md
README.md
amplify.yml
backend/.env.example
backend/eslint.config.js
backend/local.js
backend/package-lock.json
backend/package.json
backend/src/database/index.js
backend/src/handler.js
backend/src/middleware/auth.js
backend/src/modules/allocations/index.js
backend/src/modules/allocations/rules.js
backend/src/modules/assignments/index.js
backend/src/modules/deliveries/index.js
backend/src/modules/deliveries/rules.js
backend/src/modules/donations/index.js
backend/src/modules/history/index.js
backend/src/modules/inventory/index.js
backend/src/modules/requests/index.js
backend/src/modules/users/index.js
backend/src/routes/index.js
backend/src/routes/routes.json
backend/src/utils/http.js
backend/src/validation/index.js
backend/tests/aws-race.test.js
backend/tests/contract.test.js
backend/tests/core.test.js
docs/api-contract.md
docs/architecture.md
docs/authentication.md
docs/business-rules.md
docs/collaboration.md
docs/database-schema.md
docs/demo-plan.md
docs/deployment.md
docs/development-setup.md
docs/handover.md
docs/openapi.yaml
docs/original/foundation-brief.md
docs/project-scope.md
docs/state-transitions.md
docs/team-prompts/member-1.md
docs/team-prompts/member-2.md
docs/team-prompts/member-3.md
docs/team-prompts/member-4.md
docs/team-responsibilities.md
docs/testing-plan.md
frontend/.env.example
frontend/eslint.config.js
frontend/index.html
frontend/package-lock.json
frontend/package.json
frontend/src/app/App.jsx
frontend/src/components/index.jsx
frontend/src/hooks/useRecords.js
frontend/src/layouts/Dashboard.jsx
frontend/src/main.jsx
frontend/src/mocks/adapter.js
frontend/src/mocks/fixtures.json
frontend/src/mocks/routes.json
frontend/src/pages/auth/index.jsx
frontend/src/pages/donor/index.jsx
frontend/src/pages/ngo/index.jsx
frontend/src/pages/public/index.jsx
frontend/src/pages/public/winter.svg
frontend/src/pages/recipient/index.jsx
frontend/src/pages/volunteer/index.jsx
frontend/src/services/api/index.js
frontend/src/services/auth/provider.jsx
frontend/src/styles/main.css
frontend/src/utils/columns.js
frontend/tests/workflow.test.js
frontend/vite.config.js
infrastructure/README.md
infrastructure/scripts/check.sh
infrastructure/template.yaml
```
