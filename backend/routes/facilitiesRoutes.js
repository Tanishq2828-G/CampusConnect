import { Router } from 'express';
import {
  listFacilities,
  getFacilityAvailability,
  createFacility,
  updateFacility,
  listClosures,
  createClosure,
  deleteClosure,
} from '../controllers/facilitiesController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listFacilities);
router.get('/:id/availability', getFacilityAvailability);
router.get('/:id/closures', listClosures);

router.post('/', authenticate, authorizeRoles('coordinator', 'admin'), createFacility);
router.put('/:id', authenticate, authorizeRoles('coordinator', 'admin'), updateFacility);
router.post('/:id/closures', authenticate, authorizeRoles('coordinator', 'admin'), createClosure);
router.delete('/closures/:closureId', authenticate, authorizeRoles('coordinator', 'admin'), deleteClosure);

export default router;
