import express from 'express';
import { pool } from './config/database.js';
import healthRoutes from './routes/health.routes.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use('/health', healthRoutes);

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
