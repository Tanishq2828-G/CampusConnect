import { Router } from 'express';
import {
  listMatches,
  getMatchById,
  createMatch,
  updateMatch,
  updateLiveScore,
  deleteMatch,
} from '../controllers/matchesController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listMatches);
router.get('/:id', getMatchById);
router.post('/', authenticate, authorizeRoles('coordinator', 'admin'), createMatch);
router.put('/:id', authenticate, authorizeRoles('coordinator', 'admin'), updateMatch);
router.put('/:id/score', authenticate, authorizeRoles('coordinator', 'admin'), updateLiveScore);
router.delete('/:id', authenticate, authorizeRoles('coordinator', 'admin'), deleteMatch);

export default router;
