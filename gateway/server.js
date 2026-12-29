import express from 'express';
import healthRoutes from './routes/health.routes.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use('/health', healthRoutes);

const port = Number(process.env.PORT ?? 4100);
const host = process.env.HOST ?? '127.0.0.1';
const server = app.listen(port, host, () => {
  console.log(`Gateway listening at http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
