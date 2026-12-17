# Acceptance tests

## Automated locally

Backend tests cover health, invalid JSON, absent authentication, server role precedence, 501 errors, contract examples, route schema synchronization, table keys, legal and illegal progress, reservation rules, simulated duplicate and competing commits and repeated confirmation. Frontend adapter test exercises submission, receipt, consent rejection, self request, approval, shortage, allocation, duplicate, assignment, transit, confirmation, retry and history. These tests do not contact AWS.

## Required before demo

| Owner | Test and expected result |
|---|---|
| 1 + 2 | Create donor lot. Zero inventory until admin receives once. Repeat receipt conflicts. Other donors cannot see it. |
| 1 + 4 | Submit self request and volunteer assisted request. Require true consent and reference only for assisted. Reject one with reason. Rejected demand cannot use stock. |
| 2 + 3 | Allocate 3 of 7 against 10. Expect 7 stock, 4 remaining and 0 delivered. Repeat same ID gives 409 and no mutation. Reject mismatched category. |
| 2 + 3 | Fresh 10-stock lot, two approved seven-unit requests, distinct UUIDs and two admin tokens. Send simultaneous POST /allocations via Promise.all. Assert sorted statuses [201,409], consistent reads show stock 3, one allocation and untouched losing request. Repeat on fresh rows. |
| 2 + 4 | Assign active volunteer once. Wrong account gets 403. Reject skipped states. Complete legal progress. Volunteer cannot confirm. Two simultaneous admin confirmations produce one success, one 409 and one history entry. Complete only after final portion. |
| 3 | Verify expired tokens, ID tokens, disabled profiles and privilege escalation fail. Refresh and sign in separately to verify AWS persistence. Check CORS, SPA refresh and logs without private details. |
| 4 | Test widths 360, 768 and 1366, keyboard navigation, labels, empty and error states and table scrolling. Record browser, commit and evidence. Repeat integrated smoke test after every merge. |

The AWS race skeleton in backend/tests/aws-race.test.js is skipped by default. Member 3 must provide an authorized isolated seed/read/cleanup harness per the test interface. Set WARMCONNECT_RACE_HARNESS to its absolute module path only when approved. Never target production.
