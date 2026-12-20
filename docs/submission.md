# WarmConnect · AWS Winter Hacks India

**Follow a blanket from pledge to verified delivery.**

[Three-minute AWS tooling demo (MP4)](https://raw.githubusercontent.com/sriram-1111/WarmConnect-Sriram/main/docs/WarmConnect-3min.mp4) · [Short demo (2:07)](https://raw.githubusercontent.com/sriram-1111/WarmConnect-Sriram/main/docs/WarmConnect-demo.mp4) · [Source code](https://github.com/sriram-1111/WarmConnect-Sriram) · [Run the demo](../README.md#run-the-lambda-handler-with-dynamodb-local)

The three-minute recording shows the app alongside output from Docker, the AWS CLI, the AWS SDK, SAM and the backend tests. It uses a separate local instance on ports 5194 and 8034. The standard setup below uses 5178 for the website and 8027 for DynamoDB Local. Both recordings have on-screen captions and no narration.

## What does the project do?

Two shelters request eleven blankets. Only ten arrive. WarmConnect helps an NGO decide what it can promise, track who collects each delivery and verify how many blankets reach people.

A donor pledges ten blankets. Staff check the goods before adding them to inventory. River shelter requests seven urgently. A volunteer records a request for four at Pine shelter with the beneficiary’s consent, so a person without a phone or account can still ask for help. Staff review both requests and see how urgency, approval order and available stock affect the suggested allocation.

Staff reserve seven for River. A volunteer accepts the assignment and reports the handoff. Once the NGO confirms it, River sees seven of seven delivered. The donor sees seven of ten confirmed without seeing recipient records. Three blankets remain available, leaving a shortfall of one if all three go to Pine.

## How did you use AWS in your project?

WarmConnect coordinates winter clothing donations, stock allocation and verified delivery for NGOs.

**AWS open source.** We used the AWS SAM CLI to validate our serverless template and build a Node.js 24 Lambda package. We used the AWS SDK for JavaScript v3 (@aws-sdk/client-dynamodb and @aws-sdk/lib-dynamodb) to read records and apply conditional transactions that reserve stock and update requests together.

**AWS tools and services.** We ran Amazon DynamoDB Local in Docker with five tables for profiles, donations, requests, allocations and assignments. Our app invoked the Lambda handler locally using simulated API Gateway events and fictional identities. In a separate test, two admins each tried to reserve seven of ten blankets. One reservation succeeded, the other received HTTP 409, and three blankets remained.

The demo ran locally. The SAM template defines Lambda, API Gateway, DynamoDB and Cognito resources. We did not deploy live AWS services or use cloud authentication in this demo.

## What did you build and test?

- Role-specific donor, recipient, volunteer and NGO dashboards, including assisted requests and partial allocations.
- A stock preview that staff can review before committing a reservation. Conditional writes prevent two people from reserving the same units.
- A delivery history, privacy-conscious export and separate views of what was pledged, reserved and confirmed.
- A local test run with 20 passes and zero failures. One live AWS test was skipped. The concurrency check is a functional test with synthetic data.

## How can judges reproduce it?

Start Docker with Linux containers and use Node.js 24 and npm. From the repository root run `npm run dev:db`. Open http://127.0.0.1:5178 and choose **Log in**. Switch roles using **Sign out**. Data is shared across tabs until the server stops. Use fictional information only.

To reproduce the separate reservation test, keep the app running and open a second Windows Command Prompt in the repository root.

```cmd
set "DYNAMO_LOCAL=1"
npm test --prefix backend
```

The test creates temporary tables. Look for HTTP 201 and HTTP 409 followed by three blankets remaining. The [browser-only Vercel preview](https://warmconnect-awh.vercel.app/login) uses per-tab sample data. The video shows the database-backed local version.

## AI tools, credits and limitations

We used OpenAI Codex for implementation, debugging, tests, the automated walkthrough and writing assistance. OpenAI image generation created the landing illustration. The walkthrough used Playwright, Chromium and FFmpeg. All demo identities and records are fictional.

The project builds on the [shared WarmConnect foundation](https://github.com/sriram-1111/WarmConnect-Sriram/commit/73d7599). Dependencies include React, React Router, Vite, Tailwind CSS and Ajv (MIT), Lucide React (ISC), the AWS SDK and oidc-client-ts (Apache-2.0), and DM Sans and Newsreader via Fontsource (OFL-1.1). See the [frontend](../frontend/package-lock.json) and [backend](../backend/package-lock.json) lockfiles for package versions and licenses. Amazon distributes DynamoDB Local separately under its own terms.

The prototype supports one NGO and one category per request. Staff attest to delivery. No independent location or identity verification takes place in the recording.
