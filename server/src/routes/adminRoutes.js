import { Router } from 'express';
import { adminController } from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', (req, res, next) => adminController.getOverview(req, res, next));
router.get('/draft', (req, res, next) => adminController.getDraft(req, res, next));

router.put('/profile', (req, res, next) => adminController.updateProfile(req, res, next));

router.post('/projects', (req, res, next) => adminController.createProject(req, res, next));
router.put('/projects/:id', (req, res, next) => adminController.updateProject(req, res, next));
router.delete('/projects/:id', (req, res, next) => adminController.deleteProject(req, res, next));
router.patch('/projects/reorder', (req, res, next) => adminController.reorderProjects(req, res, next));

router.put('/content/:section', (req, res, next) => adminController.updateSection(req, res, next));

router.post('/publish', (req, res, next) => adminController.publish(req, res, next));
router.post('/discard', (req, res, next) => adminController.discard(req, res, next));

router.get('/messages', (req, res, next) => adminController.getMessages(req, res, next));
router.patch('/messages/:id/read', (req, res, next) => adminController.markMessageRead(req, res, next));
router.delete('/messages/:id', (req, res, next) => adminController.deleteMessage(req, res, next));

export default router;
