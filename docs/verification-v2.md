# V2 verification

## Local results

Run `npm run dev` on Node 24.22.3. A clean clone installed missing packages, served the demo and passed the browser workflow. Windows users can launch the root command in PowerShell or Git Bash. Testing used Linux. Use Git Bash for the release scripts.

| Check | Observed |
|---|---|
| Frontend and backend lint | Both passed |
| DYNAMO_LOCAL=1 npm test with DynamoDB Local 3.3.2 | 5 frontend, 13 backend including contract and database integration, 2 release guard tests passed. One live AWS race skipped. |
| Competing writes | Two seven-unit attempts on ten available yielded HTTP 201 and 409. Consistent read found three left. Duplicate delivery did not increase either delivered count. |
| Production Vite | Build passed. Entry JavaScript 272.67 kB, 87.54 kB gzip in clean-clone build. Routes, forms, charts and OIDC split. |
| SAM CLI 1.175.0 | Lint validation and package build passed. Invoked the packaged handler with a local HTTP event and received 200 with data.status ok. |
| Browser workflow | Passed from empty synthetic stock through donor submission, physical receipt, recipient and consented assistance, review, suggested reservation, CSV, assignment, handoff, confirmation, history, donor impact, search and refresh. |
| Production identity simulation | Passed PKCE verifier, access-token header, profile restoration, refresh-token exchange on reload, logout and protected route redirect. Playwright intercepted both test domains. |
| Layout | Headless Chromium 156 at 360×800, 390×844, 768×1024, 1366×900 and 1920×1080. Checked landing, sign-in, role workspaces, creation forms and staff sections. No page overflow, failed requests or console errors in the final visual run. |

## Measurements

Start the local production preview with `bash frontend/tests/identity.sh`. Its reserved identity domains are for interception only. Use `python frontend/tests/visual.py` while both servers run. The test records three fresh browser contexts per landing viewport. Final unthrottled loopback medians were 188 ms LCP and 0 CLS at 390px, and 244 ms LCP and 0.0023 CLS at 1366px.

Run Lighthouse 13.9.0 with Chrome or Chromium installed and the preview running. Use a separate terminal.

```sh
npx --yes lighthouse@13.9.0 http://localhost:5179/ --chrome-flags="--headless --disable-dev-shm-usage" --only-categories=performance,accessibility --output=json --output-path=./lighthouse-local.json
```

The isolated Linux runner also needed the Chromium no-sandbox flag. Lighthouse used its default mobile simulated throttling. Before the responsive image preload the landing page measured 96 performance, 100 accessibility and 2.8 s LCP. Two subsequent runs scored 99 and 100 with LCP 1.98 s and 2.06 s, CLS 0.0078 and 0.0004. The final run had 0 ms total blocking time. Automated scores cover the landing page only. They do not certify WCAG conformance, deployed latency, Edge behavior or real-world performance. Font delivery, JavaScript startup and the hero image remain significant.

## Security and external checks

The review covered verified subject and profile checks, disabled and forged roles, cross-user reads and updates, consent, duplicate writes, transaction rollback, response allowlists, browser storage, static exports and release guardrails. Use no real data in local mode. The activity center derives events from current records and is not an immutable audit log. The bounded dashboard uses scans for the small pilot. No map or service worker is included.

No AWS CLI v2 executable or usable AWS profile was available. No authorization for a particular account, spend and region was supplied. No provisioning, Amplify release, live Cognito verification, IAM verification, cloud persistence check or authenticated AWS race was performed. Follow deployment.md and testing-plan.md. The original private team project is separate.
