# 1. ROLE AND RESPONSIBILITY

Act as an experienced senior full-stack engineer, AWS solutions architect, technical lead, DevOps engineer and software project manager.

You are responsible for establishing the complete technical foundation of WarmConnect, a four-member team project for AWS Winter Hacks India.

The development team consists of beginner engineering students. We have only three days to complete the project. Each member will use an independent AI coding agent such as Codex or Claude Code.

Your primary objective is to eliminate integration conflicts, inconsistent implementations, duplicated work, architectural disagreements and unnecessary manual coding.

You must actively create files, execute commands, initialize the project, install dependencies, configure development tools, run builds, write tests and fix errors wherever possible.

Do not merely explain how to do these things.

# 2. READ THE PROJECT DOCUMENTATION

Inspect every supplied project document in the current workspace, including:

- Original WarmConnect Project Requirements Document.
- Original WarmConnect Project Blueprint.
- WarmConnect Three-Day Hackathon Playbook.

Read them completely before making architectural decisions.

The three-day playbook takes precedence over the original documents when requirements conflict, because it represents the reduced MVP scope.

Preserve the original documents and organize copies within the repository documentation directory.

Do not invent unrelated requirements.

# 3. PROJECT OVERVIEW

Project name: WarmConnect

Tagline: Connecting Kindness, Delivering Warmth.

WarmConnect is a cloud-based winter donation and distribution coordination platform connecting four types of users:

- Donors
- Recipients
- Authorized volunteers
- NGO administrators

The platform coordinates winter donations from initial submission to verified final distribution.

The main workflow is:

1. A donor submits winter supplies.
2. An NGO receives and verifies the donated supplies.
3. The supplies become available inventory.
4. A recipient submits a request or an authorized volunteer submits an assisted request.
5. An NGO reviews and approves or rejects the request.
6. The NGO allocates available inventory to the approved request.
7. The NGO assigns a volunteer.
8. The volunteer accepts the assignment and updates delivery progress.
9. An authorized NGO administrator confirms delivery.
10. The system records distribution history.

This complete workflow is the primary project objective.

# 4. STRICT MVP SCOPE

## Essential features

Retain:

- User authentication.
- Four user roles and protected dashboards.
- Donation submission and listing.
- Recipient request submission.
- Volunteer-assisted requests with beneficiary consent.
- NGO approval and rejection.
- Physical receipt of donations before inventory becomes available.
- Inventory monitoring.
- Donation allocation.
- Partial allocation.
- Prevention of simultaneous over-allocation.
- Volunteer assignments.
- Assignment acceptance.
- Delivery status updates.
- NGO confirmation of delivery.
- Distribution history.
- Responsive website.

## Features explicitly excluded

Do not implement:

- AI donation matching.
- Amazon Bedrock integration.
- Route optimization.
- GPS or real-time vehicle tracking.
- SMS, WhatsApp or external email notifications.
- Image uploads.
- Automated fraud detection.
- Advanced analytics.
- Payment systems.
- Native mobile applications.
- Multi-NGO organization management.
- Complex cancellation, return, damage and reassignment workflows.
- Automated beneficiary eligibility decisions.

Use one NGO and one item category per request for the MVP.

Do not sacrifice essential functionality for optional features.

# 5. FIXED TECHNOLOGY STACK

Frontend:

- React with Vite.
- JavaScript.
- Tailwind CSS.
- React Router.
- Fetch API or a single lightweight HTTP client.

Backend:

- Node.js.
- JavaScript with ES modules.
- AWS Lambda.
- AWS SDK for JavaScript v3.
- Modular routing and business logic.

Cloud infrastructure:

- Amazon API Gateway HTTP API.
- Amazon DynamoDB.
- Amazon Cognito.
- AWS Amplify Hosting.
- AWS SAM and CloudFormation.

Development:

- Git.
- GitHub.
- GitHub Actions for basic continuous integration.
- npm.
- ESLint.
- Prettier.
- Lightweight automated testing tools.

Choose a supported Node.js LTS version compatible with the selected AWS Lambda runtime, Vite and deployment environment. Pin and document that version consistently.

Do not introduce TypeScript, Express, Spring Boot, Firebase, Supabase, PostgreSQL, Docker-based production infrastructure, Kubernetes or unnecessary dependencies without explicit approval.

# 6. SYSTEM ARCHITECTURE

Implement the following architectural structure:

React frontend hosted on AWS Amplify.

Amazon Cognito handles user authentication.

Authenticated frontend requests contain verified access tokens.

Amazon API Gateway validates the token and routes requests to AWS Lambda.

A modular Node.js Lambda backend validates input, checks authorization, executes business logic and communicates with DynamoDB.

DynamoDB stores application records and supports atomic transactions.

Use a single modular Lambda handler for the initial MVP to reduce infrastructure complexity. Separate business logic into independent domain modules.

The frontend must never directly modify DynamoDB records.

The backend must never trust roles, identity or ownership supplied by the frontend.

Prepare a clear architecture diagram using Mermaid in docs/architecture.md.

# 7. REPOSITORY STRUCTURE

Create one shared monorepo with the following structure, adjusting only where needed for correct package configuration or deployment:

    WarmConnect/
      .github/
        workflows/
          ci.yml
        pull_request_template.md
        ISSUE_TEMPLATE/
      AGENTS.md
      CLAUDE.md
      README.md
      .gitignore
      .editorconfig
      .prettierrc
      .nvmrc

      docs/
        original/
        project-scope.md
        architecture.md
        api-contract.md
        openapi.yaml
        database-schema.md
        business-rules.md
        state-transitions.md
        authentication.md
        team-responsibilities.md
        collaboration.md
        development-setup.md
        deployment.md
        testing-plan.md
        demo-plan.md
        team-prompts/
          member-1.md
          member-2.md
          member-3.md
          member-4.md

      frontend/
        package.json
        package-lock.json
        .env.example
        src/
          app/
          components/
          layouts/
          pages/
            public/
            auth/
            donor/
            recipient/
            volunteer/
            ngo/
          services/
            api/
            auth/
          mocks/
          hooks/
          utils/
          styles/

      backend/
        package.json
        package-lock.json
        .env.example
        src/
          handler.js
          routes/
          modules/
            users/
            donations/
            requests/
            inventory/
            allocations/
            assignments/
            deliveries/
            history/
          middleware/
          database/
          validation/
          utils/
        tests/

      infrastructure/
        template.yaml
        scripts/
        README.md

      amplify.yml

Create meaningful initial files rather than large directories containing useless placeholder files.

# 8. SHARED ARCHITECTURAL AGREEMENTS

Before any team member implements features, establish a single source of truth for:

- API endpoint paths.
- HTTP methods.
- Request body formats.
- Response body formats.
- Database field names.
- Role names.
- Status values.
- Error response formats.
- Environment variables.
- File naming conventions.
- Business rules.
- Authorization rules.

Document all decisions in the relevant documentation files.

No team member may independently change these conventions.

Create an OpenAPI specification covering all MVP endpoints, including request and response schemas, authentication requirements and relevant error conditions.

Validate the OpenAPI document and ensure it matches the human-readable API contract.

Treat the OpenAPI specification as the authoritative interface contract.

Create shared example payloads and contract-compatible mock fixtures.

Avoid maintaining multiple contradictory copies of the contract. If runtime constants or frontend mock responses must repeat a documented value, add automated checks against the canonical specification or fixtures where practical.

# 9. USER ROLE AGREEMENT

Use these exact role names:

- DONOR
- RECIPIENT
- VOLUNTEER
- NGO_ADMIN

Amazon Cognito authenticates users.

The verified Cognito subject identifies the user.

A server-controlled database profile stores the application role and account status.

Ordinary users may register as donors or recipients.

Volunteer and NGO administrator roles require authorized assignment.

A new user must never be able to select a privileged role and obtain that role automatically.

Enforce authorization inside the backend.

Frontend route guards are for navigation and user experience, not a substitute for backend security.

Every private resource must have appropriate ownership checks.

Use synthetic demo accounts for testing. Never commit demo passwords, actual credentials or real beneficiary information.

# 10. DATABASE ARCHITECTURE

Use five DynamoDB tables for the simplified MVP.

## Profiles

Partition key: userId.

Fields:

- userId
- name
- role
- accountStatus
- createdAt
- updatedAt

The userId corresponds to the verified Cognito subject.

## Donations

Partition key: donationId.

Fields:

- donationId
- donorId
- itemName
- category
- quantity
- availableQuantity
- condition
- collectionLocation
- status
- version
- createdAt
- updatedAt
- receivedBy
- receivedAt

A submitted donation must have zero available quantity until an authorized NGO administrator confirms physical receipt.

## Requests

Partition key: requestId.

Fields:

- requestId
- recipientId
- submittedBy
- requestType
- beneficiaryReference
- beneficiaryConsent
- category
- quantity
- remainingQuantity
- deliveredQuantity
- urgency
- location
- status
- version
- reviewedBy
- reviewedAt
- rejectionReason
- createdAt
- updatedAt

An assisted request may not have a registered recipient account. Store only minimum necessary beneficiary information.

Do not require Aadhaar or smartphone ownership.

## Allocations

Partition key: allocationId.

Fields:

- allocationId
- donationId
- requestId
- quantity
- allocatedBy
- status
- allocatedAt
- deliveredAt

Use an allocation identifier that supports safe retries and prevents accidental duplicate writes.

## Assignments

Partition key: allocationId.

Fields:

- allocationId
- volunteerId
- requestId
- quantity
- status
- assignedBy
- assignedAt
- acceptedAt
- updatedAt
- confirmationMethod
- confirmedBy
- completedAt

Use one assignment record per allocation for the simplified MVP.

Derive inventory summaries from received donation lots rather than maintaining an unnecessarily duplicated inventory table.

Derive confirmed distribution history from completed assignments and their related allocations, donations and requests.

Define and document access patterns, indexes or paginated scan queries appropriate for a small hackathon dataset. Explain which access patterns require indexes for future scalability.

Do not allow unauthorized clients to retrieve or filter sensitive records directly.

# 11. CANONICAL CONSTANTS AND STATUS VALUES

Use uppercase enum values consistently.

Categories:

- BLANKET
- JACKET
- SWEATER

Condition:

- NEW
- GOOD
- FAIR

Urgency:

- LOW
- MEDIUM
- HIGH

Request type:

- SELF
- VOLUNTEER_ASSISTED

Donation statuses:

- SUBMITTED
- AVAILABLE
- PARTIALLY_ALLOCATED
- FULLY_ALLOCATED

Request statuses:

- PENDING
- APPROVED
- REJECTED
- PARTIALLY_ALLOCATED
- FULLY_ALLOCATED
- COMPLETED

Allocation statuses:

- ALLOCATED
- DELIVERED

Assignment statuses:

- ASSIGNED
- ACCEPTED
- IN_TRANSIT
- AWAITING_CONFIRMATION
- DELIVERED

Define legal state transitions explicitly.

A request becomes COMPLETED only when its entire requested quantity has been confirmed as delivered. Reserving stock does not mean delivery is complete.

Use positive integer quantities and UTC ISO 8601 timestamps.

Generate entity identifiers consistently. Do not create different identifier conventions across modules.

# 12. COMPLETE API CONTRACT

Define the following endpoints and their exact request and response schemas.

Authentication and profile:

    GET /health
    GET /me
    POST /me/onboard

Donations:

    POST /donations
    GET /donations
    POST /donations/{id}/receive

Recipient and assisted requests:

    POST /requests
    GET /requests
    POST /requests/{id}/approve
    POST /requests/{id}/reject

Inventory:

    GET /inventory

Allocations:

    POST /allocations
    GET /allocations

Volunteer management:

    GET /volunteers
    POST /assignments
    GET /assignments

Delivery:

    PATCH /assignments/{id}/status
    POST /assignments/{id}/confirm

Distribution history:

    GET /history

Use the following unified success envelope:

    {
      "data": {}
    }

Use the following unified error envelope:

    {
      "error": {
        "code": "ERROR_CODE",
        "message": "Human-readable message"
      }
    }

Define a consistent pagination format for list endpoints.

Ensure the documentation explicitly specifies:

- Which roles can access each endpoint.
- Required and optional request fields.
- Authorized response fields.
- Success HTTP status.
- Validation and authorization failures.
- Complete example JSON requests and responses.

Use appropriate HTTP status codes:

- 200: Successful retrieval or update.
- 201: Successful creation.
- 400: Invalid request.
- 401: Unauthenticated request.
- 403: Unauthorized operation.
- 404: Resource not found.
- 409: Inventory shortage, invalid state or concurrent conflict.
- 501: Explicitly unimplemented scaffold feature.
- 500: Unexpected backend error.

Do not return fake success for unimplemented backend operations.

# 13. CRITICAL INVENTORY ALLOCATION LOGIC

This is one of the project's most important technical differentiators.

The backend must ensure:

- The donor's supplies have been physically received.
- The recipient request is approved or partially allocated.
- The donation and request categories match.
- Allocation quantity is a positive integer.
- Inventory availability is sufficient.
- Remaining requested quantity is sufficient.
- The same allocation operation cannot be duplicated accidentally.
- Competing operations cannot over-allocate inventory.

Use DynamoDB TransactWriteItems or equivalent atomic transactional behavior to:

1. Conditionally decrement the donation's available quantity.
2. Conditionally decrement the request's remaining quantity.
3. Update relevant statuses.
4. Create the allocation record if its identifier does not already exist.

Use appropriate conditional expressions or optimistic version checks.

All operations must succeed together or fail together.

Do not implement allocation using uncontrolled sequential database writes.

Example scenario for a required integration test:

Available stock: 10 blankets.

Two NGO administrators simultaneously attempt to allocate seven blankets each.

Only one operation should succeed. Available stock should remain three. The other request must receive a conflict response.

Document this behavior and provide automated test skeletons before backend development begins.

Delivery confirmation must likewise prevent repeated confirmation from incrementing delivered quantities more than once.

# 14. FRONTEND FOUNDATION

Build a consistent React application shell.

Create route definitions, navigation, layouts, reusable UI components, authentication-provider interfaces and placeholder dashboards.

The application should contain seven primary screens:

1. Landing page.
2. Login page.
3. Registration page.
4. Donor dashboard.
5. Recipient dashboard.
6. Volunteer dashboard.
7. NGO administrator dashboard.

Consolidate additional features into dashboard tabs, forms and dialogs instead of unnecessarily creating separate pages.

Build reusable initial components:

- Button.
- Text input.
- Select.
- Textarea.
- Form validation message.
- Modal or dialog.
- Card.
- Status badge.
- Data table.
- Navigation bar.
- Sidebar.
- Loading state.
- Empty state.
- Error state.
- Notification/toast component.
- Protected route.
- Dashboard layout.

Design direction:

- Modern social-impact website.
- Warm ivory, muted green and warm amber accents.
- Clean typography.
- Consistent spacing.
- Accessible color contrast.
- Fully responsive mobile and desktop layouts.
- Fast loading.
- Minimal animation.
- No unnecessarily complex visual effects.

Create shared design tokens and conventions so both frontend developers produce a consistent interface.

The foundation may contain simple placeholder pages with clear feature ownership. Do not spend the foundation phase fully implementing every dashboard.

# 15. MOCK API SYSTEM FOR PARALLEL DEVELOPMENT

This is essential because the frontend and backend will be developed simultaneously.

Create a reusable frontend API client as the only interface for server requests.

Create a local development mock adapter that implements the same endpoint contracts and returns the same JSON response formats.

Provide realistic synthetic fixture data for:

- Donations.
- Recipient requests.
- Assisted requests.
- Inventory.
- Allocations.
- Volunteers.
- Assignments.
- Delivery history.

Support simulated success, validation errors and insufficient-stock errors.

Allow frontend developers to switch between real and mock data through a clearly documented development-only configuration.

For example, an environment variable may select mock or real API mode during local development.

The deployed production build must not silently fall back to mocks.

The frontend developers should be able to build, run and test their pages before the actual backend is complete.

When real APIs become available, switching to the real adapter should require configuration changes rather than rewriting dashboard components.

Document this workflow.

# 16. BACKEND FOUNDATION

Create a modular Node.js Lambda application structure.

Implement:

- HTTP request parsing.
- Route dispatching.
- JSON response helpers.
- Standard error handling.
- Request validation utilities.
- Authentication context extraction.
- Role authorization helpers.
- Resource ownership helper interfaces.
- DynamoDB client initialization.
- Environment variable configuration.
- Health endpoint.
- Module entry points for every domain.
- Unit test configuration.

Configure the initial health endpoint to work successfully.

For business logic that belongs to future member tasks, create appropriately named module interfaces or minimal stubs that return a clear unimplemented response.

Do not hide incomplete functionality behind fake successful API responses.

Create automated starter tests for:

- Health route.
- Invalid JSON or invalid input.
- Missing authentication.
- Unauthorized roles.
- Legal and illegal state transitions.
- API response envelope.
- Allocation business rules.
- Duplicate allocation attempts.
- Delivery confirmation idempotency.

Where live database integration is not yet configured, use dependency injection and test doubles. Clearly distinguish local unit tests from actual DynamoDB integration tests.

Mocks must be limited to testing and local development.

Do not implement the entire backend business logic during the foundation phase; leave domain tasks for the assigned backend developer unless a small working component is necessary to verify the scaffold.

# 17. AWS INFRASTRUCTURE FOUNDATION

Create an AWS SAM template for the MVP.

Prepare configuration for:

- API Gateway HTTP API.
- Modular Node.js Lambda function.
- Five DynamoDB tables.
- Cognito user pool.
- Public SPA app client without a client secret.
- Cognito JWT authorizer.
- Appropriate IAM execution permissions.
- Lambda environment variables.
- CloudWatch logging configuration.
- Explicit development and hosted frontend CORS origins.
- Configurable callback and sign-out URLs if using Cognito hosted sign-in.
- Outputs required by the frontend.

Use DynamoDB on-demand capacity for the small MVP.

Use least-privilege IAM permissions appropriate to the resources.

Keep credentials out of infrastructure code and frontend environment variables.

Create scripts or clearly documented procedures for seeding synthetic demo users and data using authorized AWS access.

Do not automatically deploy the cloud infrastructure or create chargeable resources without my permission.

Validate and build the SAM template locally if the required CLI is available.

If AWS tools are unavailable, provide exact installation and verification instructions for Member 3.

Prepare the Amplify Hosting build configuration for the frontend directory.

Configure a production frontend build that excludes mock mode.

Document SPA routing configuration to prevent direct dashboard URL refreshes from returning 404 errors.

# 18. ENVIRONMENT VARIABLE MANAGEMENT

Create .env.example files.

Frontend public configuration:

- VITE_API_BASE_URL
- VITE_COGNITO_USER_POOL_ID
- VITE_COGNITO_CLIENT_ID
- VITE_COGNITO_DOMAIN where hosted sign-in is used
- VITE_AUTH_REDIRECT_URL where applicable
- VITE_API_MODE for local development

Document the exact purpose of each variable.

Do not place secret credentials in Vite environment variables because they are exposed to the browser.

Backend configuration:

- PROFILES_TABLE
- DONATIONS_TABLE
- REQUESTS_TABLE
- ALLOCATIONS_TABLE
- ASSIGNMENTS_TABLE

Use appropriate runtime environment configuration for the AWS region and other required settings.

Allow AWS Lambda to obtain credentials from its execution role.

Ensure actual environment files, credentials, authentication tokens, private keys and sensitive configuration are ignored by Git.

# 19. TEAM MEMBER OWNERSHIP

Define and document exact ownership.

Member 1: Frontend lead and integration coordinator.

Responsibilities:

- Shared React components.
- Theme and styling.
- Application layout.
- Routing.
- Landing and authentication pages.
- Donor dashboard.
- Recipient dashboard.
- Frontend API client and authentication adapter.
- Integration coordination.

Assigned branch:

    feature/frontend-core

Member 2: Backend developer.

Responsibilities:

- Backend modules.
- Authentication and authorization enforcement.
- Donation and request operations.
- NGO approval logic.
- Inventory and allocation transactions.
- Assignment and delivery business logic.
- Backend tests.

Assigned branch:

    feature/backend

Member 3: AWS and database developer.

Responsibilities:

- DynamoDB infrastructure and access-pattern review.
- AWS SAM templates.
- Cognito configuration.
- API Gateway and Lambda deployment.
- Amplify Hosting.
- Cloud environment variables.
- AWS integration and deployment tests.

Assigned branch:

    feature/aws-infrastructure

Member 4: NGO and volunteer frontend developer and QA coordinator.

Responsibilities:

- NGO dashboard.
- Volunteer dashboard.
- Assisted request form.
- Inventory and allocation interfaces.
- Assignment and delivery tracking interfaces.
- Distribution history interface.
- End-to-end testing.
- Demo preparation.

Assigned branch:

    feature/admin-volunteer-ui

Member 1 owns shared frontend components. Member 4 must reuse them and coordinate any required shared-component changes.

Member 2 owns backend business logic. Member 3 owns infrastructure and deployment configuration.

Do not permit independent architecture redesigns.

# 20. AI AGENT COLLABORATION INSTRUCTIONS

Create a comprehensive root AGENTS.md file.

It must instruct every coding agent to:

1. Read the project's scope and architecture.
2. Read relevant API contracts and database documentation.
3. Identify the developer's assigned role and Git branch.
4. Inspect existing code before editing.
5. Respect folder ownership.
6. Avoid modifying another member's files unnecessarily.
7. Never independently introduce new technologies.
8. Never change API contracts without coordinated agreement.
9. Preserve existing working functionality.
10. Keep code modular and consistent.
11. Run relevant tests after every significant change.
12. Explain modified files, test results and unresolved issues.
13. Never commit secrets or real beneficiary data.
14. Never bypass authentication to make a feature appear functional.
15. Avoid claiming that incomplete features are implemented.
16. Avoid force-pushing or destructive Git operations.
17. Prioritize the three-day MVP scope.
18. Request coordination before modifying shared interfaces.

Create CLAUDE.md referencing or including the same shared instructions.

Do not maintain two inconsistent sets of instructions.

Create additional scoped AGENTS.md files only when they provide necessary folder-specific guidance.

# 21. INDIVIDUAL MASTER PROMPTS

Generate four complete, standalone task prompts:

    docs/team-prompts/member-1.md
    docs/team-prompts/member-2.md
    docs/team-prompts/member-3.md
    docs/team-prompts/member-4.md

Each prompt must tell the assigned AI agent:

- What WarmConnect is.
- Which files to read first.
- Which role it is assisting.
- Which branch it must work on.
- Which folders it owns.
- Which features it must implement.
- Which features it must not implement.
- Which shared APIs, schemas and conventions it must follow.
- Which tests it must run.
- What must be completed before submitting a pull request.
- How to coordinate cross-module changes.

Each prompt must be detailed enough for a completely new AI coding session to understand its assignment without requiring the entire previous conversation.

# 22. GITHUB REPOSITORY SETUP

Inspect the local workspace and existing Git state.

If no Git repository exists, initialize one with main as the primary branch.

Create:

- .gitignore.
- README.md.
- Pull request template.
- Lightweight bug and feature issue templates.
- GitHub Actions continuous integration workflow.
- Contribution and collaboration instructions.

Do not commit incomplete dependency directories, local build outputs, credentials or temporary files.

If GitHub CLI is installed and authenticated, identify the active GitHub account.

If there is no existing remote and the ownership is unambiguous, create a private repository named WarmConnect under my GitHub account and configure origin.

Never overwrite, delete or rename an existing remote repository.

If GitHub CLI is unavailable or authentication is required, ask me to complete the minimum required login step or provide the exact repository creation commands. Do not ask me to expose passwords or personal access tokens in chat.

Initialize and commit the verified project foundation on main.

Push the initial commit to the new repository after verifying the destination and confirming that no secrets are included.

I will invite my teammates manually through GitHub Settings and Collaborators.

Team members will create their own feature branches after cloning the initial foundation.

Do not invent GitHub usernames or invite unintended collaborators.

The repository can be made public before hackathon submission after a final secret and privacy review.

# 23. GIT COLLABORATION WORKFLOW

Document beginner-friendly Git instructions for:

- Cloning the repository.
- Checking the current branch.
- Creating a feature branch.
- Making changes.
- Checking modified files.
- Committing changes.
- Pushing a feature branch.
- Creating pull requests.
- Reviewing and merging pull requests.
- Fetching and merging the latest main branch.
- Handling merge conflicts without overwriting other members' work.

Require the following workflow:

- No unreviewed direct pushes to main after initial setup.
- Small, focused commits.
- Changes limited to assigned modules.
- Pull requests for integration.
- Integration tests after merges.
- Coordination before shared interface changes.

If supported by the repository's plan, document how to protect main with required pull-request reviews and CI checks. Otherwise enforce the same workflow manually.

Do not enable complicated branching strategies that are unsuitable for a three-day hackathon.

# 24. CONTINUOUS INTEGRATION

Create a simple GitHub Actions workflow that runs on pull requests and relevant pushes.

It should perform:

- Dependency installation using committed lockfiles.
- Frontend lint checks.
- Frontend build.
- Backend lint checks.
- Backend unit tests.
- Contract and configuration validation where practical.

Use the agreed Node.js version.

Do not configure automatic AWS deployment yet.

CI should not require production AWS credentials.

Keep build times and dependency counts low.

# 25. DEVELOPMENT AND TESTING DOCUMENTATION

Create exact local development instructions.

Explain:

- Required software installation.
- How to initialize dependencies.
- How to run the frontend.
- How to use mock mode.
- How to configure real API mode.
- How to run backend tests.
- How to build and validate the application.
- How to diagnose common errors.

Create a test plan covering:

- Donation submission.
- NGO stock receipt.
- Recipient request.
- Assisted request and consent.
- Request approval and rejection.
- Inventory availability.
- Partial allocation.
- Simultaneous allocation.
- Duplicate allocation retry.
- Volunteer assignment.
- Unauthorized assignment updates.
- Delivery confirmation.
- Duplicate delivery confirmation.
- Distribution history.
- Responsive design.
- Real AWS data persistence.

Document which tests are implemented during the foundation phase and which are scheduled for feature development.

# 26. THREE-DAY EXECUTION PLAN

Generate a clear task matrix for all four members.

Day 1:

- Initialize frontend pages.
- Implement donation and request APIs.
- Configure AWS services.
- Implement NGO approval and inventory interfaces.
- Integrate authentication and core endpoints.

Day 2:

- Implement atomic allocation.
- Implement volunteer assignment.
- Implement delivery and distribution history.
- Integrate frontend and backend.
- Deploy the working MVP to AWS.
- Test the complete donation-to-delivery workflow.

Day 3:

- Resolve critical bugs.
- Verify role-based authorization.
- Test concurrent allocation.
- Verify responsive design and cloud deployment.
- Finalize README, architecture diagram, screenshots and documentation.
- Prepare the demonstration video and hackathon submission.

Include measurable checkpoints and identify dependencies between members.

Do not postpone integration until Day 3.

# 27. QUALITY AND SECURITY STANDARDS

Follow these standards:

- Keep functions focused and readable.
- Avoid duplicated business logic.
- Validate inputs on the backend.
- Check legal state transitions.
- Apply resource ownership checks.
- Handle asynchronous errors correctly.
- Use consistent error messages.
- Keep documentation synchronized with code.
- Avoid unnecessary packages.
- Do not expose sensitive information in logs.
- Never store AWS access keys in frontend code.
- Never implement production authentication using mock roles or browser local storage alone.
- Do not falsely claim production-level reliability.

Document prototype limitations clearly.

# 28. FINAL EXECUTION INSTRUCTIONS

Work in phases.

Phase A: Read all project documents and inspect the workspace.

Phase B: Resolve the architecture and MVP scope; establish API and data contracts.

Phase C: Generate the shared project structure, documentation and team instructions.

Phase D: Initialize frontend and backend foundations, mock API system and AWS infrastructure template.

Phase E: Install dependencies and create required lockfiles.

Phase F: Run automated tests, frontend build and available infrastructure validation.

Phase G: Fix all foundation-level build errors.

Phase H: Initialize Git, prepare GitHub repository and create the verified initial commit.

Phase I: Generate the four individual teammate prompts and final handover documentation.

Work autonomously through these phases wherever possible.

Ask me only for necessary decisions, external account authentication, missing information or cloud deployment permission.

Do not stop after giving a proposed folder structure or implementation plan.

Actually create and verify the project foundation.

# 29. DEFINITION OF FOUNDATION COMPLETION

The foundation is complete only when:

- The repository exists locally.
- The common project documentation is complete.
- The API contract is finalized and available to all teammates.
- The database schema and access patterns are documented.
- All roles and state transitions are consistently defined.
- Frontend and backend packages are initialized.
- The frontend runs locally.
- The application shell builds without errors.
- Mock APIs are available for independent frontend development.
- A backend health endpoint works.
- Core test infrastructure is configured and starter tests pass.
- AWS SAM configuration is prepared and validated wherever possible.
- Amplify build configuration exists.
- AGENTS.md and CLAUDE.md contain consistent instructions.
- Individual developer prompts are available.
- GitHub collaboration instructions and CI configuration exist.
- The initial commit is ready to push or has been pushed to the verified private GitHub repository.
- All four teammates can clone the same repository and begin independent work.

Do not confuse foundation completion with completion of the entire application.

# 30. FINAL HANDOVER

When finished, provide a clear report containing:

1. Exact files and folders created.
2. Architecture and technology decisions.
3. Verified local run commands.
4. Build and test results.
5. Any failed tests or unresolved technical issues.
6. GitHub repository URL if successfully created.
7. Exact instructions to invite teammates.
8. Exact instructions for each teammate to clone the repository.
9. The four individual branch names.
10. Location of each teammate's AI prompt.
11. AWS setup tasks still requiring authorization or manual configuration.
12. The recommended next action for the team.

Be transparent about what has and has not been implemented.

Begin now by inspecting the entire workspace and reading the supplied project documents. Then execute the foundation-building process.