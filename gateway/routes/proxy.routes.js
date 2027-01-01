import { Router } from 'express';
import { createProxyController } from '../controllers/proxy.controller.js';

export function createProxyRoutes({ pool }) {
  const router = Router();
  router.use(createProxyController({ pool }));
  return router;
}
