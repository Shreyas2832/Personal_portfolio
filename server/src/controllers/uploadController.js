import { storage } from '../services/storageService.js';
import { makeSafeFilename } from '../middleware/uploadMiddleware.js';

export class UploadController {
  // POST /api/admin/upload/image
  async uploadImage(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No image file was provided or file format is unsupported.',
        });
      }

      const filename = makeSafeFilename(req.file.originalname);
      const publicUrl = await storage.saveUpload(
        'images',
        filename,
        req.file.buffer,
        req.file.mimetype
      );

      return res.json({
        success: true,
        message: 'Image uploaded successfully.',
        filename,
        url: publicUrl,
        size: req.file.size,
      });
    } catch (err) {
      next(err);
    }
  }

  // POST /api/admin/upload/resume
  async uploadResume(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No resume file was provided or document is not a PDF.',
        });
      }

      const filename = `resume-${Date.now()}.pdf`;
      const publicUrl = await storage.saveUpload(
        'resumes',
        filename,
        req.file.buffer,
        'application/pdf'
      );

      // Update draft profile resumeUrl
      const draft = await storage.readDraft();
      if (draft.profile) {
        draft.profile.resumeUrl = publicUrl;
        await storage.writeDraft(draft);
      }

      return res.json({
        success: true,
        message: 'Resume PDF uploaded successfully and draft profile updated.',
        filename,
        url: publicUrl,
        size: req.file.size,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const uploadController = new UploadController();
