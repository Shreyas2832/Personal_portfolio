import { Router } from 'express';
import { uploadController } from '../controllers/uploadController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { uploadImageMiddleware, uploadResumeMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(requireAuth);

router.post('/image', uploadImageMiddleware.single('image'), (req, res, next) =>
  uploadController.uploadImage(req, res, next)
);

router.post('/resume', uploadResumeMiddleware.single('resume'), (req, res, next) =>
  uploadController.uploadResume(req, res, next)
);

export default router;
