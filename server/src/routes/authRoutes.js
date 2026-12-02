import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/status', (req, res, next) => authController.getSetupStatus(req, res, next));
router.post('/setup', (req, res, next) => authController.setup(req, res, next));
router.post('/login', loginLimiter, (req, res, next) => authController.login(req, res, next));
router.post('/logout', (req, res) => authController.logout(req, res));
router.get('/me', requireAuth, (req, res) => authController.me(req, res));
router.put('/change-password', requireAuth, (req, res, next) => authController.changePassword(req, res, next));

export default router;
