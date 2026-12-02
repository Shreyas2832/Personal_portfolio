import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

// Sanitize filename helper
export function makeSafeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const randomStr = crypto.randomBytes(8).toString('hex');
  const timestamp = Date.now();
  return `${timestamp}-${randomStr}${ext}`;
}

// Memory storage works reliably on both local Node and read-only Vercel serverless
const memoryStorage = multer.memoryStorage();

// Filter for images
const imageFilter = (req, file, cb) => {
  const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedMime.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid image type. Only JPEG, PNG, WebP, and GIF are permitted.'), false);
  }
};

// Filter for resumes
const resumeFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid resume document. Only PDF format is accepted.'), false);
  }
};

// Note: Vercel serverless functions cap request bodies at 4.5MB
const maxImageBytes = process.env.VERCEL === '1' ? 4 * 1024 * 1024 : 5 * 1024 * 1024;
const maxResumeBytes = process.env.VERCEL === '1' ? 4 * 1024 * 1024 : 10 * 1024 * 1024;

export const uploadImageMiddleware = multer({
  storage: memoryStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: maxImageBytes,
  },
});

export const uploadResumeMiddleware = multer({
  storage: memoryStorage,
  fileFilter: resumeFilter,
  limits: {
    fileSize: maxResumeBytes,
  },
});
