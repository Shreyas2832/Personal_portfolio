import { storage } from '../services/storageService.js';
import {
  ProfileSchema,
  ProjectSchema,
  ExperienceSchema,
  SkillSchema,
  EducationSchema,
  CertificationSchema,
  AwardSchema,
  TestimonialSchema,
  BlogPostSchema,
} from '../models/schemas.js';

export class AdminController {
  // GET /api/admin/overview
  async getOverview(req, res, next) {
    try {
      const [draft, published, messages] = await Promise.all([
        storage.readDraft(),
        storage.readPublished(),
        storage.readMessages(),
      ]);

      const draftProjects = draft.projects || [];
      const publishedProjects = (published.projects || []).filter((p) => p.status === 'published');
      const unreadMessages = messages.filter((m) => !m.read);

      const profile = draft.profile || {};
      const checkFields = [
        profile.name,
        profile.title,
        profile.location,
        profile.shortIntro,
        profile.bio,
        profile.email,
        profile.githubUrl,
        profile.linkedinUrl,
        profile.resumeUrl,
        profile.profilePhotoUrl,
        draftProjects.length > 0,
        (draft.skills || []).length > 0,
        (draft.experience || []).length > 0,
      ];
      const completedFields = checkFields.filter(Boolean).length;
      const completionPercent = Math.round((completedFields / checkFields.length) * 100);

      const hasUnpublishedChanges = JSON.stringify(draft) !== JSON.stringify(published);

      return res.json({
        success: true,
        stats: {
          completionPercent,
          draftProjectsCount: draftProjects.length,
          publishedProjectsCount: publishedProjects.length,
          skillsCount: (draft.skills || []).length,
          experienceCount: (draft.experience || []).length,
          totalMessages: messages.length,
          unreadMessages: unreadMessages.length,
          hasUnpublishedChanges,
          profileUpdatedAt: profile.updatedAt || null,
        },
        recentMessages: messages.slice(0, 5),
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/admin/draft
  async getDraft(req, res, next) {
    try {
      const [draft, published] = await Promise.all([
        storage.readDraft(),
        storage.readPublished(),
      ]);
      const hasUnpublishedChanges = JSON.stringify(draft) !== JSON.stringify(published);

      return res.json({
        success: true,
        draft,
        hasUnpublishedChanges,
      });
    } catch (err) {
      next(err);
    }
  }

  // PUT /api/admin/profile
  async updateProfile(req, res, next) {
    try {
      const validated = ProfileSchema.parse(req.body);
      validated.updatedAt = new Date().toISOString();

      const draft = await storage.readDraft();
      draft.profile = validated;
      await storage.writeDraft(draft);

      return res.json({
        success: true,
        message: 'Draft profile updated successfully.',
        profile: draft.profile,
      });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/admin/projects
  async createProject(req, res, next) {
    try {
      const validated = ProjectSchema.parse(req.body);
      const draft = await storage.readDraft();

      if ((draft.projects || []).some((p) => p.slug === validated.slug)) {
        return res.status(400).json({
          success: false,
          error: `A project with the slug "${validated.slug}" already exists.`,
        });
      }

      draft.projects = draft.projects || [];
      draft.projects.push(validated);
      await storage.writeDraft(draft);

      return res.status(201).json({
        success: true,
        message: 'Project created in draft successfully.',
        project: validated,
      });
    } catch (err) {
      next(err);
    }
  }

  // PUT /api/admin/projects/:id
  async updateProject(req, res, next) {
    try {
      const { id } = req.params;
      const validated = ProjectSchema.parse(req.body);
      const draft = await storage.readDraft();

      const index = (draft.projects || []).findIndex((p) => p.id === id);
      if (index === -1) {
        return res.status(404).json({
          success: false,
          error: 'Project not found in draft.',
        });
      }

      const duplicate = draft.projects.find((p) => p.slug === validated.slug && p.id !== id);
      if (duplicate) {
        return res.status(400).json({
          success: false,
          error: `Another project already uses the slug "${validated.slug}".`,
        });
      }

      draft.projects[index] = validated;
      await storage.writeDraft(draft);

      return res.json({
        success: true,
        message: 'Project updated in draft.',
        project: validated,
      });
    } catch (err) {
      next(err);
    }
  }

  // DELETE /api/admin/projects/:id
  async deleteProject(req, res, next) {
    try {
      const { id } = req.params;
      const draft = await storage.readDraft();

      const initialLength = (draft.projects || []).length;
      draft.projects = (draft.projects || []).filter((p) => p.id !== id);

      if (draft.projects.length === initialLength) {
        return res.status(404).json({
          success: false,
          error: 'Project not found.',
        });
      }

      await storage.writeDraft(draft);
      return res.json({
        success: true,
        message: 'Project removed from draft.',
      });
    } catch (err) {
      next(err);
    }
  }

  // PATCH /api/admin/projects/reorder
  async reorderProjects(req, res, next) {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        return res.status(400).json({
          success: false,
          error: 'orderedIds must be an array of project IDs.',
        });
      }

      const draft = await storage.readDraft();
      const projectMap = new Map((draft.projects || []).map((p) => [p.id, p]));

      const reordered = [];
      orderedIds.forEach((id, idx) => {
        if (projectMap.has(id)) {
          const proj = projectMap.get(id);
          proj.order = idx + 1;
          reordered.push(proj);
          projectMap.delete(id);
        }
      });

      projectMap.forEach((proj) => {
        proj.order = reordered.length + 1;
        reordered.push(proj);
      });

      draft.projects = reordered;
      await storage.writeDraft(draft);

      return res.json({
        success: true,
        message: 'Projects reordered successfully.',
        projects: draft.projects,
      });
    } catch (err) {
      next(err);
    }
  }

  // PUT /api/admin/content/:section
  async updateSection(req, res, next) {
    try {
      const { section } = req.params;
      const { items } = req.body;

      if (!Array.isArray(items)) {
        return res.status(400).json({
          success: false,
          error: 'items must be an array.',
        });
      }

      const draft = await storage.readDraft();

      switch (section) {
        case 'skills':
          items.forEach((item) => SkillSchema.parse(item));
          draft.skills = items;
          break;
        case 'experience':
          items.forEach((item) => ExperienceSchema.parse(item));
          draft.experience = items;
          break;
        case 'education':
          items.forEach((item) => EducationSchema.parse(item));
          draft.education = items;
          break;
        case 'certifications':
          items.forEach((item) => CertificationSchema.parse(item));
          draft.certifications = items;
          break;
        case 'awards':
          items.forEach((item) => AwardSchema.parse(item));
          draft.awards = items;
          break;
        case 'testimonials':
          items.forEach((item) => TestimonialSchema.parse(item));
          draft.testimonials = items;
          break;
        case 'blogPosts':
          items.forEach((item) => BlogPostSchema.parse(item));
          draft.blogPosts = items;
          break;
        default:
          return res.status(400).json({
            success: false,
            error: `Unsupported content section: "${section}".`,
          });
      }

      await storage.writeDraft(draft);
      return res.json({
        success: true,
        message: `Section "${section}" updated in draft.`,
        items,
      });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/admin/publish
  async publish(req, res, next) {
    try {
      const result = await storage.publishDraft();
      return res.json({
        success: true,
        message: 'All draft changes have been successfully published to the live portfolio!',
        details: result,
      });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/admin/discard
  async discard(req, res, next) {
    try {
      const result = await storage.discardDraft();
      return res.json({
        success: true,
        message: result.message,
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/admin/messages
  async getMessages(req, res, next) {
    try {
      const messages = await storage.readMessages();
      return res.json({
        success: true,
        count: messages.length,
        messages,
      });
    } catch (err) {
      next(err);
    }
  }

  // PATCH /api/admin/messages/:id/read
  async markMessageRead(req, res, next) {
    try {
      const { id } = req.params;
      await storage.markMessageRead(id);
      return res.json({
        success: true,
        message: 'Message marked as read.',
      });
    } catch (err) {
      next(err);
    }
  }

  // DELETE /api/admin/messages/:id
  async deleteMessage(req, res, next) {
    try {
      const { id } = req.params;
      await storage.deleteMessage(id);
      return res.json({
        success: true,
        message: 'Message deleted from inbox.',
      });
    } catch (err) {
      next(err);
    }
  }
}

export const adminController = new AdminController();
