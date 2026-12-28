import app from './app.js';

const port = Number(process.env.PORT ?? 5000);
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Management Service listening at http://127.0.0.1:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
