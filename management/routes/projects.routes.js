import { Router } from 'express';
import { createProject, listProjects } from '../controllers/projects.controller.js';
import { registerApi } from '../controllers/registered-apis.controller.js';
import { requireClerkUser } from '../middleware/require-clerk-user.js';

const router = Router();

router.get('/', requireClerkUser, listProjects);
router.post('/', requireClerkUser, createProject);
router.post('/:projectId/apis', requireClerkUser, registerApi);

export default router;
