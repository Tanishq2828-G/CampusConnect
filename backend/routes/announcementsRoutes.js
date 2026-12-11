import { Router } from 'express';
import { listAnnouncements, createAnnouncement, deleteAnnouncement } from '../controllers/announcementsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', listAnnouncements);
router.post('/', authenticate, authorizeRoles('coordinator', 'admin'), uploadImage.single('image'), createAnnouncement);
router.delete('/:id', authenticate, authorizeRoles('coordinator', 'admin'), deleteAnnouncement);

export default router;
