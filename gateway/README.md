# RouteX Gateway Service

The Gateway is an Express service that validates an API key, identifies its project, looks up a registered API route in Neon PostgreSQL, and forwards the request to an active backend.

## Request routing

The Gateway listens on `http://127.0.0.1:4100`. The public health check is `GET /health`. All other requests require a valid `x-api-key` header.

For other requests, the Gateway finds active APIs belonging to the project associated with the key. It matches the incoming path to `route_prefix`; when multiple prefixes match, it uses the longest matching prefix. It selects the earliest-created active backend for that API, removes the matched prefix from the incoming path, and appends the remaining path to the backend's `base_url` path.

For example, an API prefix of `/v1`, backend URL `http://localhost:5001/service`, and incoming request `/v1/orders?status=open` resolve to `http://localhost:5001/service/orders?status=open`.

The Gateway forwards the HTTP method, query string, body, and applicable headers. It removes the API key and hop-by-hop headers before forwarding. It streams the backend response back to the client.

| Status | Meaning |
| --- | --- |
| `401` | API key is missing or invalid |
| `404` | No active registered API matches the request path |
| `503` | Routing data is unavailable or there is no active backend |
| `502` | The configured backend is unavailable or invalid |

The Gateway currently selects one active backend. Load balancing, retries, rate limiting, and response caching are not implemented.

## Run locally

The Gateway reads environment variables from the repository root `.env`. It requires `DATABASE_URL` and either `REDIS_URL` or `REDIS_PASSWORD` (with optional `REDIS_HOST` and `REDIS_PORT`). It connects to both Neon and Redis during startup.

Start Redis from the repository root, then change into `gateway/` and start the Gateway:

```sh
docker compose up -d redis
cd gateway
npm install
npm run dev
```

Run Gateway tests from this directory:

```sh
npm run test:proxy
npm run test:api-key-validation
```
