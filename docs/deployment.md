# Independent AWS deployment

## Approval and budget

No service is provisioned by cloning or CI. Obtain explicit approval for the chosen account, region and expected spend before starting. Check AWS Billing → Credits for balance, expiry and service restrictions, and Free Tier for remaining allowances. No credits were verified. Estimate Amplify build minutes, transfer and storage, Cognito monthly active users and email quotas, API requests, Lambda duration, transactional DynamoDB reads/writes and storage, SAM artifact storage and CloudWatch logs. Transactional writes consume more capacity than ordinary writes. Use the AWS Pricing Calculator and create a billing alert. An alert does not cap spend. Use only a dedicated development account or isolated resources.

## Secure access

Install AWS CLI v2 and SAM per infrastructure/README.md. On a trusted machine use an IAM Identity Center permission set scoped for this project's CloudFormation, SAM artifact bucket, API Gateway, Cognito, DynamoDB, Lambda, Logs and execution-role creation/pass-role. Allow Amplify administration for the independent app. Avoid root and long-lived keys. In Bash run

```sh
aws configure sso --profile warmconnect-solo
aws sso login --profile warmconnect-solo
export AWS_PROFILE=warmconnect-solo AWS_REGION=ap-south-1
aws sts get-caller-identity
```

Use the approved region. Verify caller and account against the owner's records before continuing. Never send credentials, tokens or SSO codes in chat.

## Hosting and backend

1. After approval create a new Amplify Hosting app named WarmConnect-Sriram. Authorize the GitHub app for sriram-1111/WarmConnect-Sriram only. Select main. Use the repository root build spec amplify.yml (no appRoot override). The first build can display the landing page before authentication is configured. Record the branch HTTPS origin without a trailing slash.
2. Keep the new app's custom rules empty for the hosting script. It adds exact 200 rewrites for the six application routes. If the app already has a custom rewrite policy, review it manually and ensure those paths return /index.html while static asset requests stay intact.
3. Use the following commands from the root, replacing the placeholders with the approved account and actual branch origin. Before the first deploy verify that warmconnect-sriram-ACCOUNT does not already exist in CloudFormation. On updates verify the existing stack tag Project=WarmConnect-Sriram. Do not proceed with unrelated resources, unexpected replacements or deletions.

```sh
export APPROVED_BUDGET_USD='APPROVED_AMOUNT'
export SOLO_ACCOUNT='YOUR_12_DIGIT_ACCOUNT'
export HOSTED_ORIGIN='https://YOUR-INDEPENDENT-BRANCH-HOST'
bash infrastructure/scripts/deploy.sh
```

The script checks STS, validates and builds, uses a unique Cognito prefix and asks for change-set confirmation. SAM may create its managed S3 artifact bucket. Use the same commands for updates. Avoid changing accounts, prefixes and regions. Never repoint an existing shared app.

4. Run the following from Git Bash with Node 24. The first command verifies the independent main branch, settings and stack without writes. The second sets public variables, installs missing SPA rules on an empty configuration, starts a release and polls the job. The budget is an explicit approval record, not enforcement.

```sh
node infrastructure/scripts/hosting.mjs
node infrastructure/scripts/hosting.mjs --apply
```

If existing settings prevent automation, enter the six printed public settings in Amplify → Hosting → Environment variables and redeploy main. VITE_API_BASE_URL points to the HTTP API, VITE_COGNITO_USER_POOL_ID selects the pool, VITE_COGNITO_CLIENT_ID the public client, VITE_COGNITO_DOMAIN the hosted login origin and VITE_AUTH_REDIRECT_URL the exact hosted /login URL. VITE_API_MODE must be real. To recover the settings run

```sh
aws cloudformation describe-stacks --stack-name "warmconnect-sriram-$SOLO_ACCOUNT" --region "$AWS_REGION" --query 'Stacks[0].Outputs' --output json | node infrastructure/scripts/public-config.mjs
export VITE_API_BASE_URL='https://YOUR-API-HOST'
bash infrastructure/scripts/smoke.sh
```

5. Complete the live checks in testing-plan.md. Record the live URL only after successful verification. Logs retain seven days by default. Set LOG_RETENTION to 1, 3, 5, 7, 14 or 30 before deployment. API Gateway applies a best-effort throttle of 30 requests per second and a burst of 60. Delete the isolated app and stack only with permission after judging. Review retained tables, pool, artifacts and logs separately for ongoing charges.

## Controlled demo identities

Use email aliases you control and distinct private browser profiles. Create fictional Mira (donor), Dev (recipient), Anu (volunteer), Noor and Ravi (admins) via hosted Sign up, verify email, and finish ordinary onboarding. Do not use real beneficiary details. For each approved privileged user verify their email and actual sub in the independent Cognito pool. Using the authorized AWS operator identity, open the Profiles table identified by this stack's Resources tab. Locate exactly that sub as userId, confirm the account and change only role to VOLUNTEER or NGO_ADMIN and updatedAt to current UTC ISO time. Keep accountStatus ACTIVE. Never promote arbitrary self-registrations. Sign out and back in to refresh navigation. Remove privileges or disable accounts after the demonstration. Never seed cloud identities from fixture UUIDs.

## Optional seed and rollback

After approval and identity setup, supply temporary access tokens for SOLO_TEST_DONOR, SOLO_TEST_RECIPIENT and SOLO_TEST_VOLUNTEER through a secure local secret runner. Never paste tokens in the terminal command line or chat. Run `node infrastructure/scripts/seed.mjs` to check three sessions, then repeat with `--apply` to submit the ten-blanket lot and two requests with stable retry keys. This shortcut is for rehearsal on a dedicated synthetic stack. Receipt, review and allocation always require staff. Do not run seeding and manual creation for the same demonstration.

If a release fails, stop new writes, inspect CloudFormation events and allow its normal rollback. Verify the previous stack is stable. Use Amplify's redeploy of the previous successful build if necessary. Check schema compatibility before deploying any older Lambda version. Keep retained data and obtain explicit approval before any cleanup. Stop automatic branch builds, review independent stack resources, export any required audit evidence, then remove only the approved independent app and stack through the console. Separately review retained Cognito, tables, S3 artifacts, IAM and logging charges. Never delete shared SAM resources.
