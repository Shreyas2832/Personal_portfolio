import { ContactMessageSchema } from '../models/schemas.js';
import { storage } from '../services/storageService.js';
import { emailService } from '../services/emailService.js';

export class ContactController {
  // POST /api/public/contact
  async submitContact(req, res, next) {
    try {
      // 1. Check bot honeypot
      if (req.body.website_hp && req.body.website_hp.trim() !== '') {
        // Silently drop spam bots
        return res.json({
          success: true,
          message: 'Thank you for reaching out! Your message has been received.',
        });
      }

      // 2. Validate input
      const validated = ContactMessageSchema.parse(req.body);
      const timestamp = new Date().toISOString();

      // 3. Store securely in storage (Vercel Blob or messages.json)
      const saved = await storage.addMessage({
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        message: validated.message.trim(),
        ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      });

      // 4. Send email notification if SMTP is configured
      const emailResult = await emailService.sendContactNotification({
        name: validated.name.trim(),
        email: validated.email.trim(),
        message: validated.message.trim(),
        timestamp,
      });

      return res.status(201).json({
        success: true,
        message: 'Your message has been delivered successfully. I will review it and reply promptly.',
        delivery: {
          storedLocally: true,
          emailDispatched: emailResult.sent,
          method: emailResult.method,
        },
        messageId: saved.id,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const contactController = new ContactController();
