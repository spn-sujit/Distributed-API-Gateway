# RouteX Management Service

The Management Service is an Express API on port `5000`. It verifies Clerk sessions, checks project ownership, and stores application data in Neon PostgreSQL. It does not implement a separate password or session system.

## Current endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service health |
| `GET`, `POST` | `/api/projects` | List or create the signed-in developer's projects |
| `POST` | `/api/projects/:projectId/apis` | Register an API route prefix |
| `POST` | `/api/projects/:projectId/origins` | Register an allowed origin |
| `POST`, `GET` | `/api/projects/:projectId/api-keys` | Create or list project API keys |
| `PATCH` | `/api/projects/:projectId/api-keys/:keyId/revoke` | Revoke a project API key |
| `POST` | `/api/apis/:apiId/backends` | Register a backend instance for an API |

The project and API management routes require a valid Clerk session. API keys are returned only when created; the database stores the hash and prefix.

## Run locally

From `management/`, install dependencies and start the service. It reads configuration from the repository root `.env` file and requires `DATABASE_URL`, `CLERK_SECRET_KEY`, and `VITE_CLERK_PUBLISHABLE_KEY` for its current configuration. Keep the Clerk secret key on the server only.

```sh
npm install
npm run dev
```

Available controller and database checks:

```sh
npm run test:db
npm run test:backends
npm run test:origins
npm run test:api-keys
```
