import express from 'express';
import { clerkMiddleware } from '@clerk/express';
import { pool } from './config/database.js';
import backendsRoutes from './routes/backends.routes.js';
import healthRoutes from './routes/health.routes.js';
import projectsRoutes from './routes/projects.routes.js';

const app = express();
app.disable('x-powered-by');
const allowedFrontendOrigins = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  process.env.FRONTEND_ORIGIN,
].filter(Boolean));

app.use((request, response, next) => {
  const origin = request.headers.origin;
  if (origin && allowedFrontendOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
    response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (request.method === 'OPTIONS') return response.sendStatus(204);
  }
  return next();
});

app.use(clerkMiddleware({
  publishableKey: process.env.VITE_CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
}));
app.use(express.json());
app.use('/health', healthRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/apis', backendsRoutes);

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  console.error(`Management request failed: ${error.message}`);
  return response.status(500).json({ error: 'Internal server error.' });
});

try {
  await pool.query('SELECT 1');
  console.log('Connected to Neon PostgreSQL.');
} catch (error) {
  console.error(`Could not connect to Neon PostgreSQL: ${error.message}`);
  await pool.end();
  process.exit(1);
}

const port = Number(process.env.PORT ?? 5000);
const host = process.env.HOST ?? '127.0.0.1';
const server = app.listen(port, host, () => {
  console.log(`Management Service listening at http://${host}:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
