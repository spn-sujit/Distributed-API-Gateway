import { Router } from 'express';
import { createBackendInstance } from '../controllers/backend-instances.controller.js';
import { requireClerkUser } from '../middleware/require-clerk-user.js';

const router = Router();

router.post('/:apiId/backends', requireClerkUser, createBackendInstance);

export default router;
