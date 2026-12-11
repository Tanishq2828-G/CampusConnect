import { Router } from 'express';
import { getDirectorAnalytics, getFacultyAnalytics } from '../controllers/analyticsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/director', authenticate, authorizeRoles('director', 'admin', 'coordinator'), getDirectorAnalytics);
router.get('/faculty', authenticate, authorizeRoles('faculty', 'admin', 'director'), getFacultyAnalytics);

export default router;
