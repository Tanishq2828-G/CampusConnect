import { Router } from 'express';
import {
  listMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/notificationsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listMyNotifications);
router.patch('/read-all', authenticate, markAllNotificationsRead);
router.patch('/:id/read', authenticate, markNotificationRead);

export default router;
