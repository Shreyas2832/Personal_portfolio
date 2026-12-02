import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(serverRoot, '.env') });

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-super-secret-jwt-key-change-in-prod-2026',
  cookieSecret: process.env.COOKIE_SECRET || 'dev-cookie-secret-change-in-prod-2026',
  
  // Storage Paths
  paths: {
    root: serverRoot,
    dataDir: path.join(serverRoot, 'data'),
    publishedFile: path.join(serverRoot, 'data', 'published.json'),
    draftFile: path.join(serverRoot, 'data', 'draft.json'),
    authFile: path.join(serverRoot, 'data', 'auth.json'),
    messagesFile: path.join(serverRoot, 'data', 'messages.json'),
    backupsDir: path.join(serverRoot, 'data', 'backups'),
    uploadsDir: path.join(serverRoot, 'uploads'),
    imagesDir: path.join(serverRoot, 'uploads', 'images'),
    resumesDir: path.join(serverRoot, 'uploads', 'resumes'),
  },

  // Initial Admin Defaults
  initialAdmin: {
    email: process.env.INITIAL_ADMIN_EMAIL || 'admin@portfolio.local',
    password: process.env.INITIAL_ADMIN_PASSWORD || 'AdminSecurePass2026!',
  },

  // SMTP Settings
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    receiverEmail: process.env.CONTACT_RECEIVER_EMAIL || 'admin@portfolio.local',
  },
};

