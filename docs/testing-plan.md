# Verification

Run the README checks. OpenAPI validation checks all 19 route definitions, examples, field projections, mock lists and five table keys. Backend unit tests cover health, input, identity, role precedence, state, balances and duplicate guards. Frontend Node tests cover the in-memory sequence, shortage and consent.

## Local DynamoDB integration

Use Java 21 and Maven on a private local Linux machine. In one terminal run `bash infrastructure/scripts/start-local-db.sh`. This starts an ephemeral synthetic database on port 8027. Do not expose that port. In another run `DYNAMO_LOCAL=1 npm test --prefix backend`. The test uses AWS SDK v3 against loopback with synthetic credentials and simulated verified Gateway claims. It creates and removes randomized tables, tests onboarding, owner filters, receipt and retries, assisted consent, review, pagination, role isolation, shortage, partial allocation, competing 7-of-10 writes, duplicate IDs, volunteer ownership, assignment transitions, double confirmation and history. CI runs this path. It does not test IAM or real Cognito.

## Chromium

Use Python with Playwright (`python -m pip install playwright`, `python -m playwright install chromium`). With the README demo server running execute `python frontend/tests/browser.py`. It tests desktop and mobile, invalid zero quantity, missing consent, the four-role journey and tab refresh. Set SCREENSHOTS=1 only to regenerate the sample images.

Separately run `bash frontend/tests/identity.sh` then `python frontend/tests/identity.py` in another terminal. The production test build uses reserved test domains intercepted by Playwright. It checks PKCE, callback, access-token header, profile restoration, logout and route protection with simulated identity and API responses. No AWS sign-in is involved. Rebuild normally before any release.

## Live acceptance after approval

Run deployment.md and the smoke script. Check public assets and direct dashboard refresh. Sign up, verify email, recover password, log in and out. Verify expired tokens, ID tokens, disabled profiles and unrelated owners fail. Complete demo-plan.md in separate browser sessions. Refresh after each write, inspect the corresponding test table and compare quantities. Test non-admin receipt (403), invalid quantity and missing consent (400), repeated receipt/confirmation (409) and incorrect volunteer (403). Verify mobile navigation, keyboard focus and retry after simulated offline state.

For the optional live race use an isolated approved disposable stack only. Supply SOLO_TEST_API as the verified HTTPS execute-api origin and inject fresh Cognito access tokens for the four test accounts via a secure local secret runner using SOLO_TEST_DONOR, SOLO_TEST_RECIPIENT, SOLO_TEST_ADMIN and SOLO_TEST_SECOND_ADMIN. No volunteer token is needed. Never put values in source, logs or shell history. Run `RUN_SOLO_AWS_TEST=yes node --test backend/tests/aws-race.test.js`. The test writes one synthetic donation, two requests and one successful allocation and checks balances. Keep these records isolated from the presentation dataset. Clear the session after testing.

V2 also runs the browser from an empty demonstration store, exercises the seven-unit recommendation and checks the refreshed donor impact. Run `python frontend/tests/visual.py` with dev and identity preview running for the five-width suite. See [verification-v2.md](verification-v2.md) for measurements. To show the judges just the isolated transaction test after starting DynamoDB Local, use `DYNAMO_LOCAL=1 node --test backend/tests/dynamo.test.js` from the repository root in Bash.
