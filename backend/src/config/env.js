import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');

dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

function resolveFromRoot(p, fallback) {
  const val = p || fallback;
  return path.isAbsolute(val) ? val : path.resolve(PROJECT_ROOT, val);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  siteUrl: (process.env.SITE_URL || 'https://novusdrivingschool.co.uk').replace(/\/+$/, ''),
  dbPath: resolveFromRoot(process.env.DB_PATH, './database/novus.sqlite'),
  uploadDir: resolveFromRoot(process.env.UPLOAD_DIR, './uploads'),
  backupDir: resolveFromRoot(process.env.BACKUP_DIR, './backups'),
  jwtSecret: process.env.JWT_SECRET || 'novus-local-dev-secret-change-in-production-min32chars',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@novusdrivingschool.co.uk',
  adminPassword: process.env.ADMIN_PASSWORD || 'NovusAdmin2026!ChangeMe',
  adminName: process.env.ADMIN_NAME || 'Novus Administrator',
};
