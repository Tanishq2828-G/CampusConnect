import { Router } from 'express';
import {
  createRegistration,
  getMyRegistrations,
  listAllRegistrations,
  updateRegistrationStatus,
} from '../controllers/registrationsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/mine', authenticate, authorizeRoles('student'), getMyRegistrations);
router.post('/', authenticate, authorizeRoles('student'), createRegistration);
router.get('/', authenticate, authorizeRoles('coordinator', 'admin', 'faculty', 'director'), listAllRegistrations);
router.patch('/:id/status', authenticate, authorizeRoles('coordinator', 'admin'), updateRegistrationStatus);

export default router;
