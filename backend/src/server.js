import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env, PROJECT_ROOT } from './config/env.js';
import { getDb } from './db/connection.js';
import { runSeed } from './db/seed.js';
import publicRoutes, { mountSeoEndpoints } from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

// Ensure migrations & initial idempotent seed have run (never wipes existing data)
runSeed();

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: [env.frontendOrigin, 'http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Serve uploaded media and HD static site images cleanly
  app.use('/uploads', express.static(env.uploadDir, { maxAge: '7d' }));
  app.use('/images', express.static(path.join(PROJECT_ROOT, 'frontend', 'public', 'images'), { maxAge: '7d' }));
  app.use('/data', express.static(path.join(PROJECT_ROOT, 'frontend', 'public', 'data'), { maxAge: '1h' }));

  // Enforce active database-managed 301/302 redirects on public GET requests
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/admin') || req.path.startsWith('/uploads')) {
      return next();
    }
    try {
      const db = getDb();
      const redir = db.get('SELECT to_path, status_code FROM redirects WHERE from_path = ? AND is_active = 1', req.path);
      if (redir) {
        return res.redirect(redir.status_code || 301, redir.to_path);
      }
    } catch {}
    next();
  });

  // Dynamic sitemap.xml & robots.txt
  mountSeoEndpoints(app);

  // REST API routes
  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);

  // Serve built React frontend in production (or whenever frontend/dist exists)
  const distDir = path.join(PROJECT_ROOT, 'frontend', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // API 404 fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error('[Server Error]', err);
    res.status(err.status || 500).json({
      error: env.nodeEnv === 'production' ? 'An unexpected server error occurred.' : err.message,
    });
  });

  return app;
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]).endsWith(path.join('src', 'server.js'));
if (isDirect) {
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Novus Driving School API running at http://localhost:${env.port}`);
    console.log(`SQLite DB: ${env.dbPath}`);
  });
}
