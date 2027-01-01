# RouteX

### Distributed API Gateway & Traffic Management Platform

RouteX is a distributed API Gateway platform designed to simplify backend API management and request routing.

It allows developers to register their backend APIs and route incoming client requests through a centralized gateway instead of exposing their backend services directly.

The platform aims to provide a unified layer for API management, secure request handling, traffic control, and backend communication.

**Core Idea:** Developers connect their backend services to RouteX, and RouteX manages how incoming API requests reach those services.

## Gateway request forwarding

The Gateway listens on `http://127.0.0.1:4100`. Its public health check is:

```http
GET /health
```

All other requests must include a valid `x-api-key` header. After validating the key, the Gateway uses its project ID to find an active registered API whose `route_prefix` matches the incoming path. If multiple prefixes match, the most specific prefix is selected.

The Gateway then selects the earliest-created active backend registered for that API. It removes the matched route prefix from the path, joins the remaining path to the backend's `base_url`, and forwards the HTTP method, query string, request body, and applicable headers. The `x-api-key` header and hop-by-hop headers are not forwarded to the backend.

For example, if an API has the prefix `/v1`, its backend URL is `http://localhost:5001/service`, and the incoming request is `/v1/orders?status=open`, the Gateway forwards it to `http://localhost:5001/service/orders?status=open`.

Current Gateway responses for routing failures:

- `401` — the API key is missing or invalid.
- `404` — no active registered API matches the request path.
- `503` — routing data is unavailable or the API has no active backend.
- `502` — the registered backend cannot be reached.

The Gateway currently uses one active backend per request. Load balancing, retries, rate limiting, and response caching are not implemented yet.

## Run the Gateway locally

The Gateway reads environment variables from the root `.env` file. It needs `DATABASE_URL` and either `REDIS_URL` or the Redis connection settings used by the project (`REDIS_PASSWORD`, with optional `REDIS_HOST` and `REDIS_PORT`). The Gateway checks both Neon PostgreSQL and Redis during startup.

Start Redis from the repository root, then start the Gateway:

```sh
docker compose up -d redis
cd gateway
npm install
npm run dev
```

Run the focused Gateway tests from `gateway/`:

```sh
npm run test:proxy
npm run test:api-key-validation
```
