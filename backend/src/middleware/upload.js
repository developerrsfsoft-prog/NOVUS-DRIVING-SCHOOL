import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';

if (!env.isVercel) {
  try {
    fs.mkdirSync(env.uploadDir, { recursive: true });
  } catch {}
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']);
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg']);

const storage = env.isVercel
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        try {
          fs.mkdirSync(env.uploadDir, { recursive: true });
        } catch {}
        cb(null, env.uploadDir);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const base = path
          .basename(file.originalname, ext)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 48);
        const uid = crypto.randomBytes(4).toString('hex');
        cb(null, `${base || 'media'}-${uid}${ext}`);
      },
    });

export const uploadImage = multer({
  storage,
  limits: { fileSize: env.isVercel ? 2 * 1024 * 1024 : 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      return cb(new Error('Only JPG, PNG, WebP, AVIF, and SVG image files are permitted.'));
    }
    cb(null, true);
  },
});
