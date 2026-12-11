import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  listAllBookings,
  cancelBooking,
} from '../controllers/bookingsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/mine', authenticate, authorizeRoles('student'), getMyBookings);
router.post('/', authenticate, authorizeRoles('student'), createBooking);
router.get('/', authenticate, authorizeRoles('coordinator', 'admin', 'director'), listAllBookings);
router.patch('/:id/cancel', authenticate, authorizeRoles('student', 'coordinator', 'admin'), cancelBooking);

export default router;
