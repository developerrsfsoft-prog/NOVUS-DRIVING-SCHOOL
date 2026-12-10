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

let _readyPromise = null;

export function ensureDbReady() {
  if (!_readyPromise) {
    _readyPromise = runSeed().catch((err) => {
      _readyPromise = null;
      throw err;
    });
  }
  return _readyPromise;
}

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
      origin: true,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true, limit: '4mb' }));
  app.use(cookieParser());

  // Ensure Turso / SQLite schema & seed are initialized once per cold start
  app.use(async (_req, _res, next) => {
    try {
      await ensureDbReady();
      next();
    } catch (err) {
      next(err);
    }
  });

  // Serve uploaded media and HD static site images locally (on Vercel CDN serves frontend/dist directly)
  if (!env.isVercel) {
    app.use('/uploads', express.static(env.uploadDir, { maxAge: '7d' }));
    app.use('/images', express.static(path.join(PROJECT_ROOT, 'frontend', 'public', 'images'), { maxAge: '7d' }));
    app.use('/videos', express.static(path.join(PROJECT_ROOT, 'frontend', 'public', 'videos'), { maxAge: '7d' }));
    app.use('/data', express.static(path.join(PROJECT_ROOT, 'frontend', 'public', 'data'), { maxAge: '1h' }));
  }

  // Enforce active database-managed 301/302 redirects on public GET requests
  app.use(async (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/admin') || req.path.startsWith('/uploads')) {
      return next();
    }
    try {
      const db = await getDb();
      const redir = await db.get('SELECT to_path, status_code FROM redirects WHERE from_path = ? AND is_active = 1', req.path);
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

  // Serve built React frontend locally (on Vercel, CDN + vercel.json handles static SPA routes)
  if (!env.isVercel) {
    const distDir = path.join(PROJECT_ROOT, 'frontend', 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { maxAge: '1d' }));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) return next();
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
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
  await ensureDbReady();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Novus Driving School API running at http://localhost:${env.port}`);
    console.log(`Database Engine: ${env.tursoDatabaseUrl ? `Turso (${env.tursoDatabaseUrl})` : `Local SQLite (${env.dbPath})`}`);
  });
}
