# RouteX

**Distributed API Gateway & Traffic Management Platform**

RouteX provides a dashboard and backend services for registering APIs and routing requests through a Gateway.

## Service documentation

- [Frontend](frontend/README.md)
- [Management Service](management/README.md)
- [Gateway Service](gateway/README.md)
- [Demo Backend 1](demo-backend-1/README.md)
- [Demo Backend 2](demo-backend-2/README.md)

## Local services

| Service | Default address |
| --- | --- |
| Frontend | `http://127.0.0.1:5173` |
| Management Service | `http://127.0.0.1:5000` |
| Demo Backend 1 | `http://127.0.0.1:5001` |
| Demo Backend 2 | `http://127.0.0.1:5003` |
| Gateway Service | `http://127.0.0.1:4100` |
| Redis | `127.0.0.1:6379` |

Each service README describes its current functionality, environment needs, commands, and available tests. Project environment values are read from the root `.env` file where configured. Keep secrets in `.env`; do not commit it.
