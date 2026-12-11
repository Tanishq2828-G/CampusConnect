import { Router } from 'express';
import { getPublicOverview, getDepartments, getPosters } from '../controllers/publicController.js';

const router = Router();

router.get('/overview', getPublicOverview);
router.get('/departments', getDepartments);
router.get('/posters', getPosters);

export default router;
