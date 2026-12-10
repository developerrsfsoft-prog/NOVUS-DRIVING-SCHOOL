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

const isVercel = Boolean(process.env.VERCEL);

export const env = {
  isVercel,
  nodeEnv: process.env.NODE_ENV || (isVercel ? 'production' : 'development'),
  port: Number(process.env.PORT || 5000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  siteUrl: (
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://novusdrivingschool.co.uk')
  ).replace(/\/+$/, ''),
  dbPath: isVercel ? '/tmp/novus.sqlite' : resolveFromRoot(process.env.DB_PATH, './database/novus.sqlite'),
  tursoDatabaseUrl: (process.env.TURSO_DATABASE_URL || '').trim(),
  tursoAuthToken: (process.env.TURSO_AUTH_TOKEN || '').trim(),
  uploadDir: isVercel ? '/tmp/novus-uploads' : resolveFromRoot(process.env.UPLOAD_DIR, './uploads'),
  backupDir: isVercel ? '/tmp/novus-backups' : resolveFromRoot(process.env.BACKUP_DIR, './backups'),
  jwtSecret: process.env.JWT_SECRET || 'novus-local-dev-secret-change-in-production-min32chars',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isVercel,
  adminEmail: process.env.ADMIN_EMAIL || 'admin@novusdrivingschool.co.uk',
  adminPassword: process.env.ADMIN_PASSWORD || 'NovusAdmin2026!ChangeMe',
  adminName: process.env.ADMIN_NAME || 'Novus Administrator',
};
