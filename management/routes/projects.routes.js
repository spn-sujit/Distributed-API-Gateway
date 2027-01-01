import { Router } from 'express';
import { registerOrigin } from '../controllers/allowed-origins.controller.js';
import { createApiKey, listApiKeys, revokeApiKey } from '../controllers/api-keys.controller.js';
import { createProject, listProjects } from '../controllers/projects.controller.js';
import { registerApi } from '../controllers/registered-apis.controller.js';
import { requireClerkUser } from '../middleware/require-clerk-user.js';

const router = Router();

router.get('/', requireClerkUser, listProjects);
router.post('/', requireClerkUser, createProject);
router.post('/:projectId/apis', requireClerkUser, registerApi);
router.post('/:projectId/origins', requireClerkUser, registerOrigin);
router.post('/:projectId/api-keys', requireClerkUser, createApiKey);
router.get('/:projectId/api-keys', requireClerkUser, listApiKeys);
router.patch('/:projectId/api-keys/:keyId/revoke', requireClerkUser, revokeApiKey);

export default router;
