import express from 'express';
import { pool } from './config/database.js';
import { closeRedis, connectRedis, redisClient } from './config/redis.js';
import { createApiKeyValidationMiddleware } from './middleware/validate-api-key.js';
import healthRoutes from './routes/health.routes.js';
import { createProxyRoutes } from './routes/proxy.routes.js';

const app = express();
const validateApiKey = createApiKeyValidationMiddleware({ pool, redisClient });
app.disable('x-powered-by');
app.use('/health', healthRoutes);
app.use(validateApiKey);
app.use(createProxyRoutes({ pool }));

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  console.error(`Gateway request failed: ${error.message}`);
  return res.status(500).json({ error: 'Internal server error.' });
});

try {
  await connectRedis();
  await pool.query('SELECT 1');
  console.log('Gateway connected to Neon PostgreSQL.');
} catch (error) {
  const reason = error.code ?? error.name ?? 'unknown error';
  console.error(`Gateway startup dependency check failed (${reason}).`);
  try {
    await closeRedis();
  } catch {
    // Preserve the startup failure as the reported cause.
  }
  try {
    await pool.end();
  } catch {
    // The process exits below if database shutdown also fails.
  }
  process.exit(1);
}

const port = Number(process.env.PORT ?? 4100);
const host = process.env.HOST ?? '127.0.0.1';
const server = app.listen(port, host, () => {
  console.log(`Gateway listening at http://${host}:${port}`);
});

function shutdown() {
  server.close(async () => {
    try {
      await closeRedis();
      await pool.end();
      console.log('Gateway database connections closed.');
    } catch (error) {
      console.error('Could not close Gateway database connections.');
    }
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
