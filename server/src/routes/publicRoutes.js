import { Router } from 'express';
import { publicController } from '../controllers/publicController.js';
import { contactController } from '../controllers/contactController.js';
import { contactLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/profile', (req, res, next) => publicController.getProfile(req, res, next));
router.get('/projects', (req, res, next) => publicController.getProjects(req, res, next));
router.get('/projects/:slug', (req, res, next) => publicController.getProjectBySlug(req, res, next));
router.get('/skills', (req, res, next) => publicController.getSkills(req, res, next));
router.get('/experience', (req, res, next) => publicController.getExperience(req, res, next));
router.get('/education', (req, res, next) => publicController.getEducation(req, res, next));
router.get('/extras', (req, res, next) => publicController.getExtras(req, res, next));
router.get('/resume', (req, res, next) => publicController.downloadResume(req, res, next));

// Contact submission
router.post('/contact', contactLimiter, (req, res, next) => contactController.submitContact(req, res, next));

export default router;
