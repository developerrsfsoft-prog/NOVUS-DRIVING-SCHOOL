import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import {
  clearSessionCookie,
  logAdminAction,
  requireAdmin,
  setSessionCookie,
  signAdminToken,
} from '../middleware/auth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

router.post('/login', loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a valid email and password.' });
  }
  const db = getDb();
  const admin = db.get('SELECT * FROM admins WHERE lower(email) = lower(?)', parsed.data.email);
  if (!admin || !admin.is_active) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const ok = bcrypt.compareSync(parsed.data.password, admin.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  db.run("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?", admin.id);
  const token = signAdminToken(admin);
  setSessionCookie(res, token);

  req.admin = admin;
  logAdminAction(req, 'login', 'admin', admin.id, 'Admin signed in');

  res.json({
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ success: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

router.put('/profile', requireAdmin, (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
    current_password: z.string().optional().default(''),
    new_password: z.string().optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid profile details provided.' });
  }
  const db = getDb();
  const fullAdmin = db.get('SELECT * FROM admins WHERE id = ?', req.admin.id);

  let nextHash = fullAdmin.password_hash;
  if (parsed.data.new_password) {
    if (parsed.data.new_password.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }
    if (!bcrypt.compareSync(parsed.data.current_password || '', fullAdmin.password_hash)) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    nextHash = bcrypt.hashSync(parsed.data.new_password, 12);
  }

  try {
    db.run(
      "UPDATE admins SET name = ?, email = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?",
      parsed.data.name,
      parsed.data.email.toLowerCase(),
      nextHash,
      req.admin.id
    );
    const updated = db.get('SELECT id, name, email, role FROM admins WHERE id = ?', req.admin.id);
    setSessionCookie(res, signAdminToken(updated));
    logAdminAction(req, 'update_profile', 'admin', req.admin.id, 'Updated profile');
    res.json({ admin: updated });
  } catch (err) {
    res.status(400).json({ error: 'Could not update profile (email may already be in use).' });
  }
});

export default router;
