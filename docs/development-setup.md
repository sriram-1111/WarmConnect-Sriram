# Local development

Install Git, Node 24.22.3 (or nvm install from the project root) and npm. Follow README for clean installs. Both packages are needed for contract tests. Preserve existing .env.local files. Restart Vite after environment changes.

Use localhost:5178. Mock mode requires VITE_API_MODE=mock and a loopback development host. In the same tab, sign out and choose a new role to see earlier changes. Use Reset data for a clean scenario. Mock identities are fictional. Their IDs must never seed AWS. Real mode requires an approved deployed endpoint and the public settings in deployment.md. For local real mode override VITE_AUTH_REDIRECT_URL with http://localhost:5178/login. The backend local HTTP runner exposes health and rejects unauthenticated requests. It does not mint claims.

Use useAuth().api with a contract path and optional method and body. List pages use limit and cursor, including empty filtered pages with nextCursor. The dashboard loads all pages on entry, after writes or on Refresh. Mock failures use the same HTTP statuses in thrown errors. Keep docs/openapi.yaml, docs/api-contract.md, both routes.json files, fields.json, fixtures and tests aligned.

If login fails check the host, port, Cognito callback, API CORS and API base without trailing slash. For 401 sign in again. For 403 check ACTIVE, owner and role. For 409 reload the current record before retry. If a write timed out, check the list before creating a new operation. A reservation reuses its UUID while its dialog stays open. For 500 inspect CloudWatch by request ID without copying credentials or request payloads.
