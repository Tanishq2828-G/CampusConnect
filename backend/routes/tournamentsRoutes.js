import { Router } from 'express';
import {
  listTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
} from '../controllers/tournamentsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listTournaments);
router.get('/:id', getTournamentById);
router.post('/', authenticate, authorizeRoles('coordinator', 'admin'), createTournament);
router.put('/:id', authenticate, authorizeRoles('coordinator', 'admin'), updateTournament);
router.delete('/:id', authenticate, authorizeRoles('coordinator', 'admin'), deleteTournament);

export default router;
