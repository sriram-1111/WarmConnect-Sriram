# Architecture

```mermaid
flowchart LR
  Amplify[Amplify Hosting] --> SPA[React and Vite]
  SPA <-->|Code with PKCE| Cognito
  SPA -->|Access JWT| Gateway[HTTP API]
  Cognito -->|Issuer and signing keys| Gateway
  Gateway -->|Verified claims| Lambda[One Node 24 Lambda]
  Lambda -->|SDK v3| DB[(Five DynamoDB tables)]
  Lambda --> Logs[CloudWatch Logs]
  SPA -. Local dev only .-> Mock[Tab-local demo adapter]
```

The AWS deployment is pending verification. The app uses React Router and Tailwind. Dashboard → useRecords or useAuth().api → one Fetch client. Modules run behind handler → route validator → profile authorization → domain action. Only Lambda accesses the tables from the application. See authentication.md and database-schema.md.

Use camelCase JSON and functions, PascalCase components, kebab-case documentation, index.js domain exports and .test.js tests. Node 24.22.3 for development and CI, managed nodejs24.x for Lambda. Use Prettier and ESLint in each package. Use CSS tokens --pine, --cream and --amber in frontend/src/styles/main.css, Georgia headings, shared controls, visible keyboard focus and responsive record cards. Label every input, announce errors and test narrow layouts.
