import fs from 'fs';
import path from 'path';
import { storage } from '../services/storageService.js';
import { config } from '../config/index.js';

export class PublicController {
  // GET /api/public/profile
  async getProfile(req, res, next) {
    try {
      const data = await storage.readPublished();
      return res.json({
        success: true,
        profile: data.profile || {},
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/projects
  async getProjects(req, res, next) {
    try {
      const data = await storage.readPublished();
      let projects = (data.projects || []).filter((p) => p.status === 'published');

      const { category, featured, q } = req.query;
      if (category && category !== 'All') {
        projects = projects.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }

      if (featured === 'true') {
        projects = projects.filter((p) => p.featured === true);
      }

      if (q && q.trim()) {
        const term = q.toLowerCase().trim();
        projects = projects.filter(
          (p) =>
            p.title.toLowerCase().includes(term) ||
            p.shortDescription.toLowerCase().includes(term) ||
            p.techStack.some((t) => t.toLowerCase().includes(term))
        );
      }

      projects.sort((a, b) => {
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return (a.order || 0) - (b.order || 0);
      });

      return res.json({
        success: true,
        count: projects.length,
        projects,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/projects/:slug
  async getProjectBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      const data = await storage.readPublished();
      const project = (data.projects || []).find(
        (p) => p.slug.toLowerCase() === slug.toLowerCase() && p.status === 'published'
      );

      if (!project) {
        return res.status(404).json({
          success: false,
          error: 'Project case study not found.',
        });
      }

      return res.json({
        success: true,
        project,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/skills
  async getSkills(req, res, next) {
    try {
      const data = await storage.readPublished();
      const skills = data.skills || [];

      const categories = [
        'Programming languages',
        'Frontend',
        'Backend',
        'Databases',
        'DevOps and cloud',
        'Testing',
        'Development and design tools',
      ];

      const grouped = {};
      for (const cat of categories) {
        grouped[cat] = skills
          .filter((s) => s.category === cat)
          .sort((a, b) => (a.order || 0) - (b.order || 0));
      }

      return res.json({
        success: true,
        skills,
        grouped,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/experience
  async getExperience(req, res, next) {
    try {
      const data = await storage.readPublished();
      const experience = (data.experience || []).sort((a, b) => (a.order || 0) - (b.order || 0));

      return res.json({
        success: true,
        experience,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/education
  async getEducation(req, res, next) {
    try {
      const data = await storage.readPublished();
      const education = (data.education || []).sort((a, b) => (a.order || 0) - (b.order || 0));

      return res.json({
        success: true,
        education,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/extras (certs, awards, testimonials, blog)
  async getExtras(req, res, next) {
    try {
      const data = await storage.readPublished();
      return res.json({
        success: true,
        certifications: data.certifications || [],
        awards: data.awards || [],
        testimonials: (data.testimonials || []).filter((t) => t.permissionStatus !== false),
        blogPosts: (data.blogPosts || []).filter((b) => b.status === 'published'),
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/public/resume
  async downloadResume(req, res, next) {
    try {
      const data = await storage.readPublished();
      const resumeUrl = data.profile?.resumeUrl;

      if (resumeUrl && resumeUrl.startsWith('/uploads/resumes/')) {
        const filename = path.basename(resumeUrl);
        const uploaded = await storage.getUpload('resumes', filename);
        if (uploaded) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="Shreyas-Dorugade-Software-Engineer-Resume.pdf"'
          );
          return uploaded.stream.pipe(res);
        }
      }

      if (!storage.isBlobEnabled() && fs.existsSync(config.paths.resumesDir)) {
        const files = fs.readdirSync(config.paths.resumesDir).filter((f) => f.endsWith('.pdf'));
        if (files.length > 0) {
          const latest = path.join(config.paths.resumesDir, files[files.length - 1]);
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="Shreyas-Dorugade-Software-Engineer-Resume.pdf"'
          );
          return fs.createReadStream(latest).pipe(res);
        }
      }

      if (resumeUrl && (resumeUrl.startsWith('http://') || resumeUrl.startsWith('https://'))) {
        return res.redirect(resumeUrl);
      }

      return res.status(404).json({
        success: false,
        error: 'Resume document has not been uploaded yet.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export const publicController = new PublicController();
