# WarmConnect V2 · implementation record
Baseline 5f5ad3f is the private independent implementation. The verified repository and V2 request govern. No additional PRD or blueprint was supplied.

- [x] Audit. The 19 routes already use trusted profiles, conditional receipts, atomic allocations and delivery confirmation. The SPA has role workflows but drains every page, lacks refresh tokens, hides confirmed donor outcomes and provides no priority queue or analytics.
- [x] Preserve the five tables. Extend donation responses with a confirmed count updated in the same transaction as delivery. Test owner isolation and retries.
- [x] Redesign the public site, workspace, forms, navigation, data displays and timelines. Bound the active dataset, abort stale loads, refresh only affected sources and split noncritical code.
- [x] Rank eligible requests by manual urgency, approval time and stable ID. Suggest one verified lot per decision and require explicit review. No identity inference or automatic decisions. Compute privacy-safe charts and reports from authorized data.
- [ ] Automate Windows startup, session refresh, SAM and independent Amplify setup. No cloud writes without account, region and spend approval.
- [ ] Test backend, browser workflows, accessibility, responsive layouts and performance. Update screenshots and both demo scripts.
- [ ] Deploy and test live only with approved access.

Prioritize correct balances, privacy and an offline demo. Defer PWA and locality maps because authenticated data should not enter a service worker cache and free-text locations are unreliable.
