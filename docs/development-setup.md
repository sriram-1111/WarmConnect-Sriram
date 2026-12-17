# Developer quick start

Install Git, Node.js 24.22.3 (includes npm) from nodejs.org or run `nvm install && nvm use` in the clone. Use Bash or Git Bash. Follow README from the root. Do not overwrite an existing .env.local. Run each server in its own terminal. Local backend handles health and rejects unverified requests. It never synthesizes JWT claims.

Frontend variables in frontend/.env.local are public. VITE_API_MODE=mock enables only the development adapter. Change to real and restart Vite for Fetch. VITE_API_BASE_URL is the deployed HTTP API origin without trailing slash. VITE_COGNITO_USER_POOL_ID identifies the directory, VITE_COGNITO_CLIENT_ID the public app, VITE_COGNITO_DOMAIN the hosted HTTPS origin and VITE_AUTH_REDIRECT_URL the exact /login callback. Auth settings are reserved for Member 1. A production build always excludes mocks. It shows an integration notice until real sign-in lands.

Use `const {api}=useAuth()` in components. Await `api('/donations')` or `api('/requests',{method:'POST',body:form})` and read data. Catch status and error.message. See api-contract.md for complete payloads. Use Log in to switch sample roles via Sign out without reloading. Reload resets the store. Try quantity 0 for 400 or allocate 11 against the seeded lot for 409. Fixtures live in frontend/src/mocks. Both routes.json files mirror OpenAPI metadata. Change together with contract tests.

Lambda maps PROFILES_TABLE to identity and roles, DONATIONS_TABLE to stock, REQUESTS_TABLE to demand, ALLOCATIONS_TABLE to reservations and ASSIGNMENTS_TABLE to delivery. SAM injects physical table names. Lambda provides AWS_REGION and execution-role credentials. No AWS variables needed for local tests.

```sh
npm run lint --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
npm run lint --prefix backend
npm test --prefix backend
bash infrastructure/scripts/check.sh
```

Run both installs first because backend contract tests import the mock adapter. Last command requires SAM. If Vite uses another port, free 5173 for Cognito callbacks. For missing packages check node -v and rerun npm ci in both folders. For 401 check token type and expiry, 403 profile status and ownership, 409 reload latest quantities, 501 track the member task. For CORS check exact origins and rebuild Amplify after public variable changes.
