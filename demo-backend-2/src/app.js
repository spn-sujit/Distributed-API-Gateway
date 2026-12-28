import express from 'express';

const app = express();

app.disable('x-powered-by');
app.get('/health', (_request, response) => {
  response.json({ status: 'ok', service: 'demo-backend-2' });
});

export default app;
