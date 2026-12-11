import { Router } from 'express';
import {
  listSports,
  getSportBySlug,
  createSport,
  updateSport,
  listTeams,
  createTeam,
  addTeamPlayer,
  deleteTeam,
} from '../controllers/sportsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listSports);
router.get('/teams/all', listTeams);
router.post('/teams', authenticate, authorizeRoles('coordinator', 'admin'), createTeam);
router.post('/teams/:id/players', authenticate, authorizeRoles('coordinator', 'admin'), addTeamPlayer);
router.delete('/teams/:id', authenticate, authorizeRoles('coordinator', 'admin'), deleteTeam);

router.get('/:slug', getSportBySlug);
router.post('/', authenticate, authorizeRoles('coordinator', 'admin'), createSport);
router.put('/:id', authenticate, authorizeRoles('coordinator', 'admin'), updateSport);

export default router;
