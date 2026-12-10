import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/connection.js';

export const SESSION_COOKIE_NAME = 'novus_admin_session';

export function signAdminToken(admin) {
  return jwt.sign(
    { sub: admin.id, email: admin.email, role: admin.role, name: admin.name },
    env.jwtSecret,
    { expiresIn: '12h' }
  );
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
}

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const payload = jwt.verify(token, env.jwtSecret);
    const db = await getDb();
    const admin = await db.get(
      'SELECT id, name, email, role, is_active FROM admins WHERE id = ?',
      payload.sub
    );
    if (!admin || !admin.is_active) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Account inactive or invalid session' });
    }
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

export async function logAdminAction(req, action, entityType, entityId = '', details = '') {
  try {
    const db = await getDb();
    await db.run(
      'INSERT INTO audit_logs (admin_id, admin_email, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      req.admin?.id ?? null,
      req.admin?.email ?? '',
      action,
      entityType,
      String(entityId ?? ''),
      typeof details === 'string' ? details : JSON.stringify(details)
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}
