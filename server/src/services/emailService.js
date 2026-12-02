import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

class EmailService {
  constructor() {
    this.transporter = null;
    this.configured = false;
    this.init();
  }

  init() {
    if (config.smtp.host && config.smtp.user && config.smtp.pass) {
      try {
        this.transporter = nodemailer.createTransport({
          host: config.smtp.host,
          port: config.smtp.port,
          secure: config.smtp.secure,
          auth: {
            user: config.smtp.user,
            pass: config.smtp.pass,
          },
        });
        this.configured = true;
      } catch (err) {
        console.warn('[EmailService] SMTP transporter initialization failed:', err.message);
        this.configured = false;
      }
    } else {
      this.configured = false;
    }
  }

  isConfigured() {
    return this.configured;
  }

  async sendContactNotification({ name, email, message, timestamp }) {
    if (!this.configured || !this.transporter) {
      return {
        sent: false,
        method: 'local-inbox',
        note: 'SMTP not configured in server environment; message stored safely in Admin Messages Inbox.'
      };
    }

    try {
      const mailOptions = {
        from: `"Portfolio Contact Form" <${config.smtp.user}>`,
        to: config.smtp.receiverEmail,
        replyTo: `"${name}" <${email}>`,
        subject: `[Portfolio Inquiry] New message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nTime: ${timestamp}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #0B0F14; color: #F8FAFC; border-radius: 8px;">
            <h2 style="color: #60A5FA; border-bottom: 1px solid #1F2937; padding-bottom: 10px;">New Portfolio Contact Inquiry</h2>
            <p><strong>From:</strong> ${name} (&lt;<a href="mailto:${email}" style="color: #60A5FA;">${email}</a>&gt;)</p>
            <p><strong>Date:</strong> ${timestamp}</p>
            <div style="background: #121821; border-left: 4px solid #3B82F6; padding: 15px; margin-top: 15px; border-radius: 4px;">
              <p style="white-space: pre-wrap; margin: 0; color: #E2E8F0;">${message}</p>
            </div>
            <p style="margin-top: 25px; font-size: 12px; color: #64748B;">This notification was generated from your personal portfolio website.</p>
          </div>
        `,
      };

      const info = await this.transporter.sendMail(mailOptions);
      return { sent: true, method: 'smtp', messageId: info.messageId };
    } catch (err) {
      console.error('[EmailService] Failed to send email notification:', err.message);
      return {
        sent: false,
        method: 'local-inbox-fallback',
        error: err.message,
        note: 'SMTP transmission failed; message remains preserved in Admin Messages Inbox.'
      };
    }
  }
}

export const emailService = new EmailService();

