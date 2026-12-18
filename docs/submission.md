# WarmConnect · AWS Winter Hacks India

## Project write-up

A winter drive can promise the same blanket twice if pledges and verified stock share a single count. WarmConnect separates those events. An NGO records physical receipt, reviews self-service or consented volunteer requests, and reserves supplies in portions. Volunteers see pickup and delivery details for assigned work. Staff verify the final handoff. Recipients can distinguish reserved units from delivered units.

The React client uses Cognito and an HTTP API. A Node.js Lambda authorizes operations against server-controlled profiles. DynamoDB transactions couple each stock change to the matching demand and a unique allocation. In a local DynamoDB test two competing reservations for seven from ten produced one successful write, one conflict and three remaining units. This is a functional test, not a production performance measurement.

## Submission checklist

- [x] Independent repository and preserved source history
- [x] Role workflows, contract checks, DynamoDB Local tests, responsive screenshots and local browser checks
- [x] SAM validation, packaged Lambda health and Amplify build specification
- [x] Architecture diagram and three-minute recording script
- [ ] Check event rules, credits, AWS account and deployment approval
- [ ] Connect independent Amplify app, deploy SAM, apply public outputs and verify CORS and SPA rewrite
- [ ] Create synthetic users, verify recovery, login, authorization, refresh, race and delivery against AWS
- [ ] Record the demo, check video sharing and omit secrets or personal details
- [ ] Add only verified URLs. Verify judge access to code without changing visibility without permission
- [ ] Submit required fields, credits and AI disclosure before the deadline. Plan cleanup after judging

## V2 differentiator

Recommendations use manually entered urgency, approval order and verified stock. Staff review the quantity, and DynamoDB conditions remain authoritative. A donor sees confirmed units without seeing recipient records. Activity views and exported category counts explain where stock went. See [technical evidence](verification-v2.md) and [both presentation scripts](demo-plan.md).
