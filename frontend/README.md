# RouteX Frontend

React + Vite dashboard for RouteX. The frontend includes the Home, Sign In, Sign Up, Dashboard, and Projects pages. Clerk provides sign-in and sign-up UI. The Projects page lists and creates projects through the Management API. Dashboard traffic and health panels are currently informational placeholders and are not connected to live Gateway analytics or service health.

## Run locally

From `frontend/`, install dependencies and start Vite. The Vite configuration reads environment variables from the repository root. Set `VITE_CLERK_PUBLISHABLE_KEY` in the root `.env` file before starting the frontend. The key is public by design; never put `CLERK_SECRET_KEY` in frontend code or a `VITE_` variable.

```sh
npm install
npm run dev
```

Run a production build with:

```sh
npm run build
```

The Management API base URL defaults to `http://127.0.0.1:5000` and can be changed with `VITE_MANAGEMENT_API_URL`.
