# Distributed API Gateway & Traffic Management Platform

This repository will contain a React + Vite dashboard and independently runnable Node.js services for registering developer APIs and routing requests through a gateway.

## Repository areas

- `frontend/` — React + Vite dashboard. It will use Clerk for developer sign-in and call the Management Service through REST APIs.
- `management/` — Express control-plane service for projects, registered APIs, origins, API keys, and traffic configuration.
- `gateway/` — Express data-plane service for validating project requests and forwarding them to registered backends.
- `database/migrations/` — Versioned SQL migrations for Neon PostgreSQL.
- `infrastructure/nginx/` — Nginx configuration, to be added in the load-balancing milestone.
- `demo-backend-1/` and `demo-backend-2/` — Independent sample Express backends for forwarding demonstrations.

The first initialization milestone provides independent development entry points for the dashboard, Management Service, Gateway, and both demo backends. Clerk, Neon, Redis, Docker Compose, and gateway request behavior are intentionally not configured yet.

## Run the initial applications

Run `npm install` in each of `frontend/`, `management/`, `gateway/`, `demo-backend-1/`, and `demo-backend-2/`.

Then start each independently with `npm run dev` from its folder:

| Application | Local URL | Health endpoint |
|---|---|---|
| Dashboard | `http://127.0.0.1:5173` | Vite page |
| Management Service | `http://127.0.0.1:5000` | `/health` |
| Gateway | `http://127.0.0.1:4100` | `/health` |
| Demo Backend 1 | `http://127.0.0.1:5001` | `/health` |
| Demo Backend 2 | `http://127.0.0.1:5003` | `/health` |

Each Express service also has a `start` script for running without file watching.

## Planned request path

```text
Developer browser -> Nginx -> Gateway -> registered developer backend
                         Dashboard -> Management Service -> Neon PostgreSQL
```

Later milestones will add shared Redis-backed traffic controls, a BullMQ analytics worker, a second gateway instance, and Nginx load balancing without combining the Management Service and Gateway responsibilities.
