import { Router } from 'express';
import {
  getAdminOverview,
  listUsers,
  createUser,
  updateUserRoleOrStatus,
  listAuditLogs,
  listSettings,
  updateSetting,
  listAllPosters,
  createPoster,
  deletePoster,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', listUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUserRoleOrStatus);
router.get('/audit-logs', listAuditLogs);
router.get('/settings', listSettings);
router.put('/settings', updateSetting);
router.get('/posters', listAllPosters);
router.post('/posters', uploadImage.single('image'), createPoster);
router.delete('/posters/:id', deletePoster);

export default router;
