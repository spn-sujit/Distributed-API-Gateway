import { Router } from 'express';
import { createProject, listProjects } from '../controllers/projects.controller.js';
import { requireClerkUser } from '../middleware/require-clerk-user.js';

const router = Router();

router.get('/', requireClerkUser, listProjects);
router.post('/', requireClerkUser, createProject);

export default router;
