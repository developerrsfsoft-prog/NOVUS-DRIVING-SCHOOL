import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/connection.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { logAdminAction, requireAdmin, requireRole } from '../middleware/auth.js';
import { haversineKm, sanitizeRichHtml, sanitizeText, slugify } from '../middleware/validate.js';
import { uploadImage } from '../middleware/upload.js';
import { buildLocationPageContent } from '../db/locationContent.js';

const router = express.Router();
router.use(requireAdmin);

const CENTRE_LAT = 53.9820173;
const CENTRE_LNG = -1.5358488;

function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function parseJsonSafe(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

// 1. DASHBOARD OVERVIEW & SYSTEM STATUS
router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const [
      newEnq,
      totEnq,
      newBook,
      totBook,
      pubSvc,
      totSvc,
      pubLoc,
      totLoc,
      pubRev,
      totFaq,
      totMed,
      recentBookings,
      recentEnquiries,
      recentLogs,
      allLocs,
      allPages,
      allSeo,
      bookingStatuses,
      enquiryStatuses,
      recentBookingDates,
      recentEnquiryDates,
      recentAuditDates,
    ] = await Promise.all([
      db.get("SELECT COUNT(*) as c FROM enquiries WHERE status = 'new'"),
      db.get('SELECT COUNT(*) as c FROM enquiries'),
      db.get("SELECT COUNT(*) as c FROM booking_requests WHERE status = 'new'"),
      db.get('SELECT COUNT(*) as c FROM booking_requests'),
      db.get('SELECT COUNT(*) as c FROM services WHERE is_published = 1'),
      db.get('SELECT COUNT(*) as c FROM services'),
      db.get('SELECT COUNT(*) as c FROM locations WHERE is_published = 1'),
      db.get('SELECT COUNT(*) as c FROM locations'),
      db.get('SELECT COUNT(*) as c FROM reviews WHERE is_published = 1'),
      db.get('SELECT COUNT(*) as c FROM faqs WHERE is_published = 1'),
      db.get('SELECT COUNT(*) as c FROM media'),
      db.all('SELECT * FROM booking_requests ORDER BY created_at DESC LIMIT 6'),
      db.all('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 6'),
      db.all('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12'),
      db.all('SELECT distance_km, tier, county, is_published FROM locations WHERE is_within_20km = 1'),
      db.get('SELECT COUNT(*) as c FROM pages WHERE is_published = 1'),
      db.get('SELECT COUNT(*) as c FROM seo_metadata'),
      db.all('SELECT status, COUNT(*) as c FROM booking_requests GROUP BY status'),
      db.all('SELECT status, COUNT(*) as c FROM enquiries GROUP BY status'),
      db.all("SELECT substr(created_at, 1, 10) as day, COUNT(*) as c FROM booking_requests GROUP BY day ORDER BY day DESC LIMIT 7"),
      db.all("SELECT substr(created_at, 1, 10) as day, COUNT(*) as c FROM enquiries GROUP BY day ORDER BY day DESC LIMIT 7"),
      db.all("SELECT substr(created_at, 1, 10) as day, COUNT(*) as c FROM audit_logs GROUP BY day ORDER BY day DESC LIMIT 7"),
    ]);

    const stats = {
      newEnquiries: Number(newEnq?.c || 0),
      totalEnquiries: Number(totEnq?.c || 0),
      newBookings: Number(newBook?.c || 0),
      totalBookings: Number(totBook?.c || 0),
      publishedServices: Number(pubSvc?.c || 0),
      totalServices: Number(totSvc?.c || 0),
      publishedLocations: Number(pubLoc?.c || 0),
      totalLocations: Number(totLoc?.c || 0),
      publishedReviews: Number(pubRev?.c || 0),
      totalFaqs: Number(totFaq?.c || 0),
      totalMedia: Number(totMed?.c || 0),
      totalPages: Number(allPages?.c || 0),
      totalSeoRoutes: Number(allSeo?.c || 0),
    };

    // Real 20 km radius ring distribution
    const radiusDistribution = [
      { label: '0–5 km', range: 'Core Harrogate', count: allLocs.filter((l) => l.distance_km <= 5).length, cumulative: allLocs.filter((l) => l.distance_km <= 5).length },
      { label: '5–10 km', range: 'Knaresborough Ring', count: allLocs.filter((l) => l.distance_km > 5 && l.distance_km <= 10).length, cumulative: allLocs.filter((l) => l.distance_km <= 10).length },
      { label: '10–15 km', range: 'Wetherby & Otley', count: allLocs.filter((l) => l.distance_km > 10 && l.distance_km <= 15).length, cumulative: allLocs.filter((l) => l.distance_km <= 15).length },
      { label: '15–20 km', range: 'Ripon & Ilkley Edge', count: allLocs.filter((l) => l.distance_km > 15 && l.distance_km <= 20).length, cumulative: allLocs.filter((l) => l.distance_km <= 20).length },
    ];

    const locationTiers = [
      { label: 'Tier 1 Core Hubs', key: 'primary', count: allLocs.filter((l) => l.tier === 'primary').length, color: '#C8102E' },
      { label: 'Tier 2 Towns & Villages', key: 'secondary', count: allLocs.filter((l) => l.tier === 'secondary').length, color: '#061133' },
      { label: 'Tier 3 Outer Communities', key: 'review', count: allLocs.filter((l) => l.tier === 'review').length, color: '#D4A017' },
    ];

    const countyMap = {};
    for (const l of allLocs) {
      const c = l.county || 'North Yorkshire';
      countyMap[c] = (countyMap[c] || 0) + 1;
    }
    const countyBreakdown = Object.entries(countyMap).map(([label, count]) => ({ label, count }));

    // Build last 7 calendar days real activity timeline
    const bDateMap = Object.fromEntries(recentBookingDates.map((r) => [r.day, Number(r.c)]));
    const eDateMap = Object.fromEntries(recentEnquiryDates.map((r) => [r.day, Number(r.c)]));
    const aDateMap = Object.fromEntries(recentAuditDates.map((r) => [r.day, Number(r.c)]));
    const dailyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const short = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      dailyActivity.push({
        day: iso,
        label: short,
        bookings: bDateMap[iso] || 0,
        enquiries: eDateMap[iso] || 0,
        adminActions: aDateMap[iso] || 0,
      });
    }

    let dbSizeBytes = 0;
    if (!db.isTurso) {
      try {
        dbSizeBytes = fs.statSync(env.dbPath).size;
      } catch {}
    }

    res.json({
      stats,
      analytics: {
        radiusDistribution,
        locationTiers,
        countyBreakdown,
        dailyActivity,
        bookingStatuses: bookingStatuses.map((r) => ({ status: r.status, count: Number(r.c) })),
        enquiryStatuses: enquiryStatuses.map((r) => ({ status: r.status, count: Number(r.c) })),
      },
      recentBookings,
      recentEnquiries,
      recentLogs,
      system: {
        nodeVersion: process.version,
        uptimeSeconds: Math.round(process.uptime()),
        dbSizeKb: db.isTurso ? 0 : Math.round(dbSizeBytes / 1024),
        dbPath: db.isTurso ? env.tursoDatabaseUrl : env.dbPath,
        engine: db.isTurso ? 'Turso libSQL (SQLite Cloud)' : 'Local SQLite',
      },
    });
  })
);

router.get(
  '/status',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    let dbSizeBytes = 0;
    if (!db.isTurso) {
      try {
        dbSizeBytes = fs.statSync(env.dbPath).size;
      } catch {}
    }
    let backups = 0;
    try {
      if (fs.existsSync(env.backupDir)) {
        backups = fs.readdirSync(env.backupDir).filter((f) => f.endsWith('.sqlite') || f.endsWith('.json')).length;
      }
    } catch {}
    const auditLogs = await db.all('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30');
    res.json({
      status: 'healthy',
      engine: db.isTurso ? 'Turso libSQL (SQLite Cloud)' : 'Local SQLite',
      nodeVersion: process.version,
      environment: env.nodeEnv,
      uptimeSeconds: Math.round(process.uptime()),
      dbSizeBytes,
      backupCount: backups,
      auditLogs,
    });
  })
);

// 2. WEBSITE SETTINGS & BRANDING
router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM website_settings ORDER BY category ASC, key ASC');
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    res.json({ settings: map, rows });
  })
);

router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const updates = req.body?.settings || req.body;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ error: 'Invalid settings payload.' });
    }
    const db = await getDb();
    await db.transaction(async (tx) => {
      for (const [key, val] of Object.entries(updates)) {
        if (typeof key !== 'string' || !key.trim()) continue;
        await tx.run(
          `INSERT INTO website_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
          key.trim(),
          String(val ?? '')
        );
      }
    });
    await logAdminAction(req, 'update', 'website_settings', 'bulk', `Updated ${Object.keys(updates).length} keys`);
    const rows = await db.all('SELECT key, value FROM website_settings');
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    res.json({ settings: map });
  })
);

// 3. PAGES MANAGER
router.get(
  '/pages',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM pages ORDER BY id ASC');
    res.json(rows.map((p) => ({ ...p, content: parseJsonSafe(p.content_json, {}) })));
  })
);

router.put(
  '/pages/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM pages WHERE id = ?', Number(req.params.id));
    if (!existing) return res.status(404).json({ error: 'Page not found' });

    const b = req.body;
    const contentJson = b.content !== undefined ? JSON.stringify(b.content) : existing.content_json;
    await db.run(
      `UPDATE pages SET title = ?, subtitle = ?, hero_badge = ?, hero_image = ?, content_json = ?, body_html = ?, seo_title = ?, meta_description = ?, is_published = ?, updated_at = datetime('now')
       WHERE id = ?`,
      sanitizeText(b.title ?? existing.title),
      sanitizeText(b.subtitle ?? existing.subtitle),
      sanitizeText(b.hero_badge ?? existing.hero_badge),
      sanitizeText(b.hero_image ?? existing.hero_image),
      contentJson,
      sanitizeRichHtml(b.body_html ?? existing.body_html),
      sanitizeText(b.seo_title ?? existing.seo_title),
      sanitizeText(b.meta_description ?? existing.meta_description),
      b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
      existing.id
    );
    await logAdminAction(req, 'update', 'page', existing.slug, `Updated page ${existing.slug}`);
    const updated = await db.get('SELECT * FROM pages WHERE id = ?', existing.id);
    res.json({ ...updated, content: parseJsonSafe(updated.content_json, {}) });
  })
);

// 4. SERVICES MANAGER
router.get(
  '/services',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM services ORDER BY display_order ASC, id ASC');
    res.json(
      rows.map((s) => ({
        ...s,
        highlights: parseJsonSafe(s.highlights_json, []),
        curriculum: parseJsonSafe(s.curriculum_json, []),
        faqs: parseJsonSafe(s.faqs_json, []),
      }))
    );
  })
);

router.post(
  '/services',
  asyncHandler(async (req, res) => {
    const b = req.body;
    const name = sanitizeText(b.name || '');
    if (name.length < 2) return res.status(400).json({ error: 'Service name is required.' });
    const slug = slugify(b.slug || name);
    const db = await getDb();
    try {
      const info = await db.run(
        `INSERT INTO services (slug, name, short_title, category, badge, summary, description, vehicle_info, highlights_json, curriculum_json, faqs_json, price_note, image_url, image_alt, seo_title, meta_description, display_order, is_featured, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        slug,
        name,
        sanitizeText(b.short_title || name),
        sanitizeText(b.category || 'Driving Lessons'),
        sanitizeText(b.badge || ''),
        sanitizeText(b.summary || ''),
        sanitizeText(b.description || ''),
        sanitizeText(b.vehicle_info || ''),
        JSON.stringify(Array.isArray(b.highlights) ? b.highlights : []),
        JSON.stringify(Array.isArray(b.curriculum) ? b.curriculum : []),
        JSON.stringify(Array.isArray(b.faqs) ? b.faqs : []),
        sanitizeText(b.price_note || 'Enquire for current rates'),
        sanitizeText(b.image_url || '/images/hero-harrogate-driving.jpg'),
        sanitizeText(b.image_alt || name),
        sanitizeText(b.seo_title || `${name} | Novus Driving School Harrogate`),
        sanitizeText(b.meta_description || b.summary || ''),
        Number(b.display_order || 10),
        b.is_featured ? 1 : 0,
        b.is_published !== false ? 1 : 0
      );
      await logAdminAction(req, 'create', 'service', info.lastInsertRowid, `Created service ${name}`);
      const created = await db.get('SELECT * FROM services WHERE id = ?', Number(info.lastInsertRowid));
      res.status(201).json({
        ...created,
        highlights: parseJsonSafe(created.highlights_json, []),
        curriculum: parseJsonSafe(created.curriculum_json, []),
        faqs: parseJsonSafe(created.faqs_json, []),
      });
    } catch {
      res.status(400).json({ error: 'Could not create service (URL slug must be unique).' });
    }
  })
);

router.put(
  '/services/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM services WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Service not found.' });
    const b = req.body;
    const slug = slugify(b.slug || existing.slug);
    try {
      await db.run(
        `UPDATE services SET slug = ?, name = ?, short_title = ?, category = ?, badge = ?, summary = ?, description = ?, vehicle_info = ?,
         highlights_json = ?, curriculum_json = ?, faqs_json = ?, price_note = ?, image_url = ?, image_alt = ?, seo_title = ?, meta_description = ?,
         display_order = ?, is_featured = ?, is_published = ?, updated_at = datetime('now') WHERE id = ?`,
        slug,
        sanitizeText(b.name ?? existing.name),
        sanitizeText(b.short_title ?? existing.short_title),
        sanitizeText(b.category ?? existing.category),
        sanitizeText(b.badge ?? existing.badge),
        sanitizeText(b.summary ?? existing.summary),
        sanitizeText(b.description ?? existing.description),
        sanitizeText(b.vehicle_info ?? existing.vehicle_info),
        b.highlights !== undefined ? JSON.stringify(b.highlights) : existing.highlights_json,
        b.curriculum !== undefined ? JSON.stringify(b.curriculum) : existing.curriculum_json,
        b.faqs !== undefined ? JSON.stringify(b.faqs) : existing.faqs_json,
        sanitizeText(b.price_note ?? existing.price_note),
        sanitizeText(b.image_url ?? existing.image_url),
        sanitizeText(b.image_alt ?? existing.image_alt),
        sanitizeText(b.seo_title ?? existing.seo_title),
        sanitizeText(b.meta_description ?? existing.meta_description),
        b.display_order !== undefined ? Number(b.display_order) : existing.display_order,
        b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured,
        b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
        id
      );
      await logAdminAction(req, 'update', 'service', id, `Updated service ${b.name || existing.name}`);
      const updated = await db.get('SELECT * FROM services WHERE id = ?', id);
      res.json({
        ...updated,
        highlights: parseJsonSafe(updated.highlights_json, []),
        curriculum: parseJsonSafe(updated.curriculum_json, []),
        faqs: parseJsonSafe(updated.faqs_json, []),
      });
    } catch {
      res.status(400).json({ error: 'Failed to update service (slug conflict).' });
    }
  })
);

router.delete(
  '/services/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT name FROM services WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Service not found.' });
    await db.run('DELETE FROM services WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'service', id, `Deleted service ${existing.name}`);
    res.json({ success: true });
  })
);

// 5. LOCATIONS & LOCATION SEO PAGE CONTENT MANAGER
router.get(
  '/locations',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all(
      `SELECT l.*, lp.h1_heading, lp.seo_title, lp.meta_description, lp.image_url, lp.image_alt
       FROM locations l
       LEFT JOIN location_pages lp ON lp.location_id = l.id
       ORDER BY l.distance_km ASC, l.name ASC`
    );
    res.json(rows);
  })
);

router.post(
  '/locations',
  asyncHandler(async (req, res) => {
    const b = req.body;
    const name = sanitizeText(b.name || '');
    const lat = Number(b.latitude);
    const lng = Number(b.longitude);
    if (!name || Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ error: 'Location name, valid latitude, and longitude are required.' });
    }
    const distKm = haversineKm(CENTRE_LAT, CENTRE_LNG, lat, lng);
    if (distKm > 20.0) {
      return res.status(400).json({
        error: `${name} is ${distKm} km from Harrogate HG2 8AY, which exceeds the strict 20.0 km radius policy.`,
      });
    }
    const slug = slugify(b.slug || name);
    const db = await getDb();
    const nextCount = Number((await db.get('SELECT COUNT(*) as c FROM locations'))?.c || 0) + 1;
    const code = `LOC-${String(nextCount).padStart(3, '0')}`;
    try {
      const info = await db.run(
        `INSERT INTO locations (location_code, slug, name, location_type, county, postcode, latitude, longitude, distance_km, direction, tier, is_within_20km, main_keyword, supporting_keywords, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        code,
        slug,
        name,
        sanitizeText(b.location_type || 'Village'),
        sanitizeText(b.county || 'North Yorkshire'),
        sanitizeText(b.postcode || ''),
        lat,
        lng,
        distKm,
        sanitizeText(b.direction || ''),
        ['primary', 'secondary', 'review'].includes(b.tier) ? b.tier : 'secondary',
        sanitizeText(b.main_keyword || `Driving Lessons ${name}`),
        sanitizeText(b.supporting_keywords || `Driving School in ${name}; Driving Instructor ${name}`),
        b.is_published ? 1 : 0
      );
      const created = await db.get('SELECT * FROM locations WHERE id = ?', Number(info.lastInsertRowid));
      const pageContent = buildLocationPageContent(created);
      await db.run(
        `INSERT INTO location_pages (location_id, h1_heading, seo_title, meta_description, intro_paragraph, local_driving_info, local_area_guide, landmarks_json, test_centre_notes, faqs_json, image_url, image_alt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        created.id, pageContent.h1_heading, pageContent.seo_title, pageContent.meta_description,
        pageContent.intro_paragraph, pageContent.local_driving_info, pageContent.local_area_guide,
        pageContent.landmarks_json, pageContent.test_centre_notes, pageContent.faqs_json,
        pageContent.image_url, pageContent.image_alt
      );
      await logAdminAction(req, 'create', 'location', created.id, `Added location ${name} (${distKm} km)`);
      res.status(201).json(created);
    } catch {
      res.status(400).json({ error: 'Could not create location (slug already exists).' });
    }
  })
);

router.put(
  '/locations/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM locations WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Location not found.' });
    const b = req.body;
    const lat = b.latitude !== undefined ? Number(b.latitude) : existing.latitude;
    const lng = b.longitude !== undefined ? Number(b.longitude) : existing.longitude;
    const distKm = haversineKm(CENTRE_LAT, CENTRE_LNG, lat, lng);
    if (distKm > 20.0) {
      return res.status(400).json({ error: `Coordinates place location at ${distKm} km (> 20.0 km limit).` });
    }
    const slug = slugify(b.slug || existing.slug);
    try {
      await db.run(
        `UPDATE locations SET slug = ?, name = ?, location_type = ?, county = ?, postcode = ?, latitude = ?, longitude = ?, distance_km = ?, direction = ?, tier = ?, main_keyword = ?, supporting_keywords = ?, is_published = ?, updated_at = datetime('now')
         WHERE id = ?`,
        slug,
        sanitizeText(b.name ?? existing.name),
        sanitizeText(b.location_type ?? existing.location_type),
        sanitizeText(b.county ?? existing.county),
        sanitizeText(b.postcode ?? existing.postcode),
        lat,
        lng,
        distKm,
        sanitizeText(b.direction ?? existing.direction),
        ['primary', 'secondary', 'review'].includes(b.tier) ? b.tier : existing.tier,
        sanitizeText(b.main_keyword ?? existing.main_keyword),
        sanitizeText(b.supporting_keywords ?? existing.supporting_keywords),
        b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
        id
      );
      await logAdminAction(req, 'update', 'location', id, `Updated location ${b.name || existing.name}`);
      res.json(await db.get('SELECT * FROM locations WHERE id = ?', id));
    } catch {
      res.status(400).json({ error: 'Failed to update location (duplicate slug).' });
    }
  })
);

router.delete(
  '/locations/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT name FROM locations WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Location not found.' });
    await db.run('DELETE FROM locations WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'location', id, `Deleted location ${existing.name}`);
    res.json({ success: true });
  })
);

router.get(
  '/locations/:id/content',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const loc = await db.get('SELECT * FROM locations WHERE id = ?', id);
    if (!loc) return res.status(404).json({ error: 'Location not found.' });
    const page = await db.get('SELECT * FROM location_pages WHERE location_id = ?', id);
    res.json({
      location: loc,
      content: page
        ? {
            ...page,
            landmarks: parseJsonSafe(page.landmarks_json, []),
            faqs: parseJsonSafe(page.faqs_json, []),
          }
        : null,
    });
  })
);

router.put(
  '/locations/:id/content',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const loc = await db.get('SELECT * FROM locations WHERE id = ?', id);
    if (!loc) return res.status(404).json({ error: 'Location not found.' });
    const existing = await db.get('SELECT * FROM location_pages WHERE location_id = ?', id);
    const b = req.body;
    const landmarksJson = b.landmarks !== undefined ? JSON.stringify(b.landmarks) : existing?.landmarks_json || '[]';
    const faqsJson = b.faqs !== undefined ? JSON.stringify(b.faqs) : existing?.faqs_json || '[]';

    if (existing) {
      await db.run(
        `UPDATE location_pages SET h1_heading = ?, seo_title = ?, meta_description = ?, intro_paragraph = ?, local_driving_info = ?, local_area_guide = ?, landmarks_json = ?, test_centre_notes = ?, faqs_json = ?, image_url = ?, image_alt = ?, updated_at = datetime('now')
         WHERE location_id = ?`,
        sanitizeText(b.h1_heading ?? existing.h1_heading),
        sanitizeText(b.seo_title ?? existing.seo_title),
        sanitizeText(b.meta_description ?? existing.meta_description),
        sanitizeText(b.intro_paragraph ?? existing.intro_paragraph),
        sanitizeText(b.local_driving_info ?? existing.local_driving_info),
        sanitizeText(b.local_area_guide ?? existing.local_area_guide),
        landmarksJson,
        sanitizeText(b.test_centre_notes ?? existing.test_centre_notes),
        faqsJson,
        sanitizeText(b.image_url ?? existing.image_url),
        sanitizeText(b.image_alt ?? existing.image_alt),
        id
      );
    } else {
      await db.run(
        `INSERT INTO location_pages (location_id, h1_heading, seo_title, meta_description, intro_paragraph, local_driving_info, local_area_guide, landmarks_json, test_centre_notes, faqs_json, image_url, image_alt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        sanitizeText(b.h1_heading || `Driving Lessons in ${loc.name}`),
        sanitizeText(b.seo_title || `Driving Lessons ${loc.name} | Novus Driving School`),
        sanitizeText(b.meta_description || ''),
        sanitizeText(b.intro_paragraph || ''),
        sanitizeText(b.local_driving_info || ''),
        sanitizeText(b.local_area_guide || ''),
        landmarksJson,
        sanitizeText(b.test_centre_notes || ''),
        faqsJson,
        sanitizeText(b.image_url || `/images/locations/${loc.slug}.jpg`),
        sanitizeText(b.image_alt || `Driving lessons in ${loc.name}`)
      );
    }
    await logAdminAction(req, 'update', 'location_page', id, `Updated SEO content for ${loc.name}`);
    const updated = await db.get('SELECT * FROM location_pages WHERE location_id = ?', id);
    res.json({
      ...updated,
      landmarks: parseJsonSafe(updated.landmarks_json, []),
      faqs: parseJsonSafe(updated.faqs_json, []),
    });
  })
);

// 6. REVIEWS MANAGER
router.get(
  '/reviews',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT * FROM reviews ORDER BY display_order ASC, id DESC'));
  })
);

router.post(
  '/reviews',
  asyncHandler(async (req, res) => {
    const b = req.body;
    if (!b.author_name || !b.review_text) {
      return res.status(400).json({ error: 'Author name and review text are required.' });
    }
    const db = await getDb();
    const info = await db.run(
      `INSERT INTO reviews (author_name, source, rating, review_text, owner_reply, review_date_label, service_tag, location_tag, image_url, is_verified, is_published, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      sanitizeText(b.author_name),
      sanitizeText(b.source || 'Google Maps'),
      Math.min(5, Math.max(1, Number(b.rating || 5))),
      sanitizeText(b.review_text),
      sanitizeText(b.owner_reply || ''),
      sanitizeText(b.review_date_label || 'Verified Student Review'),
      sanitizeText(b.service_tag || ''),
      sanitizeText(b.location_tag || 'Harrogate'),
      sanitizeText(b.image_url || ''),
      b.is_verified !== false ? 1 : 0,
      b.is_published !== false ? 1 : 0,
      Number(b.display_order || 10)
    );
    await logAdminAction(req, 'create', 'review', info.lastInsertRowid, `Added review by ${b.author_name}`);
    res.status(201).json(await db.get('SELECT * FROM reviews WHERE id = ?', Number(info.lastInsertRowid)));
  })
);

router.put(
  '/reviews/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM reviews WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Review not found.' });
    const b = req.body;
    await db.run(
      `UPDATE reviews SET author_name = ?, source = ?, rating = ?, review_text = ?, owner_reply = ?, review_date_label = ?, service_tag = ?, location_tag = ?, image_url = ?, is_verified = ?, is_published = ?, display_order = ?, updated_at = datetime('now')
       WHERE id = ?`,
      sanitizeText(b.author_name ?? existing.author_name),
      sanitizeText(b.source ?? existing.source),
      Math.min(5, Math.max(1, Number(b.rating ?? existing.rating))),
      sanitizeText(b.review_text ?? existing.review_text),
      sanitizeText(b.owner_reply ?? existing.owner_reply),
      sanitizeText(b.review_date_label ?? existing.review_date_label),
      sanitizeText(b.service_tag ?? existing.service_tag),
      sanitizeText(b.location_tag ?? existing.location_tag),
      sanitizeText(b.image_url ?? existing.image_url),
      b.is_verified !== undefined ? (b.is_verified ? 1 : 0) : existing.is_verified,
      b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
      b.display_order !== undefined ? Number(b.display_order) : existing.display_order,
      id
    );
    await logAdminAction(req, 'update', 'review', id, `Updated review #${id}`);
    res.json(await db.get('SELECT * FROM reviews WHERE id = ?', id));
  })
);

router.delete(
  '/reviews/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    await db.run('DELETE FROM reviews WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'review', id, `Deleted review #${id}`);
    res.json({ success: true });
  })
);

// 7. FAQ MANAGER
router.get(
  '/faqs',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT * FROM faqs ORDER BY display_order ASC, id ASC'));
  })
);

router.post(
  '/faqs',
  asyncHandler(async (req, res) => {
    const b = req.body;
    if (!b.question || !b.answer) return res.status(400).json({ error: 'Question and answer are required.' });
    const db = await getDb();
    const info = await db.run(
      'INSERT INTO faqs (category, question, answer, display_order, is_featured, is_published) VALUES (?, ?, ?, ?, ?, ?)',
      sanitizeText(b.category || 'General'),
      sanitizeText(b.question),
      sanitizeText(b.answer),
      Number(b.display_order || 10),
      b.is_featured ? 1 : 0,
      b.is_published !== false ? 1 : 0
    );
    await logAdminAction(req, 'create', 'faq', info.lastInsertRowid, 'Created FAQ');
    res.status(201).json(await db.get('SELECT * FROM faqs WHERE id = ?', Number(info.lastInsertRowid)));
  })
);

router.put(
  '/faqs/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM faqs WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'FAQ not found.' });
    const b = req.body;
    await db.run(
      "UPDATE faqs SET category = ?, question = ?, answer = ?, display_order = ?, is_featured = ?, is_published = ?, updated_at = datetime('now') WHERE id = ?",
      sanitizeText(b.category ?? existing.category),
      sanitizeText(b.question ?? existing.question),
      sanitizeText(b.answer ?? existing.answer),
      b.display_order !== undefined ? Number(b.display_order) : existing.display_order,
      b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured,
      b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
      id
    );
    await logAdminAction(req, 'update', 'faq', id, `Updated FAQ #${id}`);
    res.json(await db.get('SELECT * FROM faqs WHERE id = ?', id));
  })
);

router.delete(
  '/faqs/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    await db.run('DELETE FROM faqs WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'faq', id, `Deleted FAQ #${id}`);
    res.json({ success: true });
  })
);

// 8. ENQUIRY MANAGER & CSV EXPORT
router.get(
  '/enquiries',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT * FROM enquiries ORDER BY created_at DESC'));
  })
);

router.get(
  '/enquiries/export.csv',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM enquiries ORDER BY created_at DESC');
    const header = ['ID', 'Full Name', 'Email', 'Phone', 'Service', 'Location', 'Message', 'Status', 'Internal Notes', 'Created At'];
    const csv = [
      header.map(csvEscape).join(','),
      ...rows.map((r) =>
        [r.id, r.full_name, r.email, r.phone, r.interested_service, r.location, r.message, r.status, r.internal_notes, r.created_at]
          .map(csvEscape)
          .join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="novus-enquiries.csv"');
    res.send(csv);
  })
);

router.put(
  '/enquiries/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM enquiries WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });
    const allowedStatuses = ['new', 'contacted', 'in_progress', 'resolved', 'archived'];
    const nextStatus = allowedStatuses.includes(req.body.status) ? req.body.status : existing.status;
    await db.run(
      "UPDATE enquiries SET status = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?",
      nextStatus,
      sanitizeText(req.body.internal_notes ?? existing.internal_notes),
      id
    );
    await logAdminAction(req, 'update', 'enquiry', id, `Status -> ${nextStatus}`);
    res.json(await db.get('SELECT * FROM enquiries WHERE id = ?', id));
  })
);

router.delete(
  '/enquiries/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    await db.run('DELETE FROM enquiries WHERE id = ?', Number(req.params.id));
    await logAdminAction(req, 'delete', 'enquiry', req.params.id, 'Deleted enquiry');
    res.json({ success: true });
  })
);

// 9. BOOKING REQUESTS MANAGER & CSV EXPORT
router.get(
  '/bookings',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT * FROM booking_requests ORDER BY created_at DESC'));
  })
);

router.get(
  '/bookings/export.csv',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM booking_requests ORDER BY created_at DESC');
    const header = ['Ref', 'Full Name', 'Phone', 'Email', 'Lesson Type', 'Preferred Date', 'Preferred Time', 'Pickup Location', 'Additional Info', 'Status', 'Notes', 'Created At'];
    const csv = [
      header.map(csvEscape).join(','),
      ...rows.map((r) =>
        [r.reference_code, r.full_name, r.phone, r.email, r.lesson_type, r.preferred_date, r.preferred_time, r.pickup_location, r.additional_info, r.status, r.internal_notes, r.created_at]
          .map(csvEscape)
          .join(',')
      ),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="novus-booking-requests.csv"');
    res.send(csv);
  })
);

router.put(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM booking_requests WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'Booking request not found.' });
    const allowed = ['new', 'contacted', 'scheduled', 'completed', 'cancelled'];
    const nextStatus = allowed.includes(req.body.status) ? req.body.status : existing.status;
    await db.run(
      "UPDATE booking_requests SET status = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?",
      nextStatus,
      sanitizeText(req.body.internal_notes ?? existing.internal_notes),
      id
    );
    await logAdminAction(req, 'update', 'booking_request', id, `Status -> ${nextStatus}`);
    res.json(await db.get('SELECT * FROM booking_requests WHERE id = ?', id));
  })
);

router.delete(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    await db.run('DELETE FROM booking_requests WHERE id = ?', Number(req.params.id));
    await logAdminAction(req, 'delete', 'booking_request', req.params.id, 'Deleted booking request');
    res.json({ success: true });
  })
);

// 10. IMAGE / MEDIA LIBRARY
router.get(
  '/media',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT * FROM media ORDER BY created_at DESC'));
  })
);

router.post('/media', (req, res, next) => {
  uploadImage.single('image')(req, res, async (err) => {
    try {
      if (err) return res.status(400).json({ error: err.message || 'Image upload failed.' });
      if (!req.file) return res.status(400).json({ error: 'Please select an image file to upload.' });
      const db = await getDb();
      let filename = req.file.filename;
      let url = `/uploads/${req.file.filename}`;
      if (env.isVercel && req.file.buffer) {
        const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
        const base = path
          .basename(req.file.originalname, ext)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 48);
        filename = `${base || 'media'}-${crypto.randomBytes(4).toString('hex')}${ext}`;
        url = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }
      const info = await db.run(
        'INSERT INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
        filename,
        sanitizeText(req.file.originalname),
        url,
        req.file.mimetype,
        req.file.size,
        sanitizeText(req.body.alt_text || req.file.originalname),
        sanitizeText(req.body.category || 'general')
      );
      await logAdminAction(req, 'upload', 'media', info.lastInsertRowid, `Uploaded ${filename}`);
      res.status(201).json(await db.get('SELECT * FROM media WHERE id = ?', Number(info.lastInsertRowid)));
    } catch (e) {
      next(e);
    }
  });
});

router.delete(
  '/media/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const item = await db.get('SELECT * FROM media WHERE id = ?', id);
    if (!item) return res.status(404).json({ error: 'Media item not found.' });
    if (!env.isVercel) {
      const filePath = path.join(env.uploadDir, item.filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch {}
      }
    }
    await db.run('DELETE FROM media WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'media', id, `Deleted ${item.filename}`);
    res.json({ success: true });
  })
);

// 11. SEO METADATA & REDIRECTS
router.get(
  '/seo',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const [metadata, redirects] = await Promise.all([
      db.all('SELECT * FROM seo_metadata ORDER BY route_path ASC'),
      db.all('SELECT * FROM redirects ORDER BY id DESC'),
    ]);
    res.json({ metadata, redirects });
  })
);

router.put(
  '/seo/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM seo_metadata WHERE id = ?', id);
    if (!existing) return res.status(404).json({ error: 'SEO entry not found.' });
    const b = req.body;
    await db.run(
      "UPDATE seo_metadata SET seo_title = ?, meta_description = ?, canonical_url = ?, og_title = ?, og_description = ?, og_image = ?, robots = ?, updated_at = datetime('now') WHERE id = ?",
      sanitizeText(b.seo_title ?? existing.seo_title),
      sanitizeText(b.meta_description ?? existing.meta_description),
      sanitizeText(b.canonical_url ?? existing.canonical_url),
      sanitizeText(b.og_title ?? existing.og_title),
      sanitizeText(b.og_description ?? existing.og_description),
      sanitizeText(b.og_image ?? existing.og_image),
      sanitizeText(b.robots ?? existing.robots),
      id
    );
    await logAdminAction(req, 'update', 'seo_metadata', existing.route_path, 'Updated SEO metadata');
    res.json(await db.get('SELECT * FROM seo_metadata WHERE id = ?', id));
  })
);

router.post(
  '/redirects',
  asyncHandler(async (req, res) => {
    const fromPath = sanitizeText(req.body.from_path || '');
    const toPath = sanitizeText(req.body.to_path || '');
    const code = Number(req.body.status_code) === 302 ? 302 : 301;
    if (!fromPath.startsWith('/') || !toPath.startsWith('/')) {
      return res.status(400).json({ error: 'Both from_path and to_path must start with /' });
    }
    const db = await getDb();
    try {
      const info = await db.run(
        'INSERT INTO redirects (from_path, to_path, status_code, is_active) VALUES (?, ?, ?, 1)',
        fromPath,
        toPath,
        code
      );
      await logAdminAction(req, 'create', 'redirect', info.lastInsertRowid, `${fromPath} -> ${toPath}`);
      res.status(201).json(await db.get('SELECT * FROM redirects WHERE id = ?', Number(info.lastInsertRowid)));
    } catch {
      res.status(400).json({ error: 'A redirect for that source path already exists.' });
    }
  })
);

router.delete(
  '/redirects/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    await db.run('DELETE FROM redirects WHERE id = ?', Number(req.params.id));
    await logAdminAction(req, 'delete', 'redirect', req.params.id, 'Deleted redirect');
    res.json({ success: true });
  })
);

// 12. ADMIN USERS MANAGEMENT
router.get(
  '/users',
  requireRole('super_admin'),
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    res.json(await db.all('SELECT id, name, email, role, is_active, last_login_at, created_at FROM admins ORDER BY id ASC'));
  })
);

router.post(
  '/users',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(400).json({ error: 'Name, email, and password (min 8 chars) are required.' });
    }
    const db = await getDb();
    const safeRole = ['super_admin', 'editor', 'viewer'].includes(role) ? role : 'editor';
    try {
      const info = await db.run(
        'INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
        sanitizeText(name),
        sanitizeText(email).toLowerCase(),
        bcrypt.hashSync(String(password), 12),
        safeRole
      );
      await logAdminAction(req, 'create', 'admin_user', info.lastInsertRowid, `Created ${email} (${safeRole})`);
      res.status(201).json(
        await db.get('SELECT id, name, email, role, is_active, created_at FROM admins WHERE id = ?', Number(info.lastInsertRowid))
      );
    } catch {
      res.status(400).json({ error: 'An admin user with that email already exists.' });
    }
  })
);

router.delete(
  '/users/:id',
  requireRole('super_admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (id === req.admin.id) return res.status(400).json({ error: 'You cannot delete your own active account.' });
    const db = await getDb();
    await db.run('DELETE FROM admins WHERE id = ?', id);
    await logAdminAction(req, 'delete', 'admin_user', id, 'Deleted admin user');
    res.json({ success: true });
  })
);

// 13. SQLITE / TURSO DATABASE BACKUPS
router.get(
  '/backups',
  asyncHandler(async (_req, res) => {
    fs.mkdirSync(env.backupDir, { recursive: true });
    const files = fs
      .readdirSync(env.backupDir)
      .filter((f) => f.endsWith('.sqlite') || f.endsWith('.json'))
      .map((f) => {
        const st = fs.statSync(path.join(env.backupDir, f));
        return { filename: f, sizeBytes: st.size, createdAt: st.mtime.toISOString() };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json(files);
  })
);

router.post(
  '/backups',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const ext = db.isTurso ? 'json' : 'sqlite';
    const filename = `novus-backup-${stamp}.${ext}`;
    const dest = path.join(env.backupDir, filename);
    await db.backupTo(dest);
    const st = fs.statSync(dest);
    await logAdminAction(req, 'backup', 'database', filename, `Created database backup (${st.size} bytes)`);
    res.status(201).json({ filename, sizeBytes: st.size, createdAt: st.mtime.toISOString() });
  })
);

router.get(
  '/backups/:filename',
  asyncHandler(async (req, res) => {
    const safe = path.basename(req.params.filename);
    if (!safe.endsWith('.sqlite') && !safe.endsWith('.json')) {
      return res.status(400).json({ error: 'Invalid backup file.' });
    }
    const target = path.join(env.backupDir, safe);
    if (!fs.existsSync(target)) return res.status(404).json({ error: 'Backup not found.' });
    res.download(target, safe);
  })
);

export default router;
