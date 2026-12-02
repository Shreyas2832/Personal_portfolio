import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { config } from './config/index.js';
import { initDirectories, storage } from './services/storageService.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize local folders when running outside Vercel
initDirectories();

const app = express();

// Trust Vercel / reverse-proxy headers so rate limiters and req.ip work accurately
app.set('trust proxy', 1);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// CORS configuration
const allowedOrigins = [
  config.clientOrigin,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        config.nodeEnv !== 'production'
      ) {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(config.cookieSecret));

// Static / Blob uploads serving
if (storage.isBlobEnabled()) {
  app.get('/uploads/:folder(images|resumes)/:filename', async (req, res, next) => {
    try {
      const { folder, filename } = req.params;
      const uploaded = await storage.getUpload(folder, filename);
      if (!uploaded) {
        return res.status(404).json({ success: false, error: 'File not found.' });
      }
      res.setHeader('Content-Type', uploaded.contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return uploaded.stream.pipe(res);
    } catch (err) {
      next(err);
    }
  });
} else {
  app.use('/uploads', express.static(config.paths.uploadsDir));
}

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: storage.isBlobEnabled() ? 'vercel-blob' : 'local-fs',
    timestamp: new Date().toISOString(),
  });
});

// Local production: Serve React static build (on Vercel, CDN serves client/dist directly)
if (process.env.VERCEL !== '1') {
  const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

// Error handler
app.use(errorHandler);

// Start standalone HTTP listener only when running outside Vercel serverless & test runner
const isSmokeTest = process.argv[1]?.includes('smoke.test.js');
if (process.env.VERCEL !== '1' && !isSmokeTest) {
  app.listen(config.port, () => {
    console.log(`[Portfolio Server] Listening on http://localhost:${config.port}`);
    console.log(`[Portfolio Server] Environment: ${config.nodeEnv}`);
  });
}

export default app;
