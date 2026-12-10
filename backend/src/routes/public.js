import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { getDb } from '../db/connection.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  bookingSchema,
  enquirySchema,
  hashIp,
  haversineKm,
  sanitizeText,
} from '../middleware/validate.js';

const router = express.Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from your network. Please wait a few minutes or call 07706 900297.' },
});

function parseJsonSafe(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

async function getSettingsMap(db) {
  const rows = await db.all('SELECT key, value FROM website_settings');
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const check = await db.get('SELECT 1 as ok');
    res.json({
      status: 'ok',
      engine: db.isTurso ? 'turso-libsql' : 'local-sqlite',
      database: check?.ok === 1 ? 'connected' : 'error',
      timestamp: new Date().toISOString(),
    });
  })
);

router.get(
  '/site',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const [settings, services, featuredLocations, locCountRow, seoRows] = await Promise.all([
      getSettingsMap(db),
      db.all(
        `SELECT id, slug, name, short_title, category, badge, summary, vehicle_info, price_note, image_url, image_alt, is_featured, display_order
         FROM services WHERE is_published = 1 ORDER BY display_order ASC, id ASC`
      ),
      db.all(
        `SELECT id, slug, name, location_type, county, postcode, distance_km, direction, tier
         FROM locations WHERE is_published = 1 ORDER BY CASE tier WHEN 'primary' THEN 1 WHEN 'secondary' THEN 2 ELSE 3 END, distance_km ASC LIMIT 16`
      ),
      db.get('SELECT COUNT(*) as c FROM locations WHERE is_published = 1'),
      db.all('SELECT * FROM seo_metadata'),
    ]);

    const seoMap = {};
    for (const row of seoRows) seoMap[row.route_path] = row;

    res.json({
      settings,
      services,
      featuredLocations,
      publishedLocationCount: Number(locCountRow?.c || 0),
      seoMap,
    });
  })
);

router.get(
  '/pages/:slug',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const page = await db.get('SELECT * FROM pages WHERE slug = ? AND is_published = 1', req.params.slug);
    if (!page) return res.status(404).json({ error: 'Page not found' });
    res.json({
      ...page,
      content: parseJsonSafe(page.content_json, {}),
    });
  })
);

router.get(
  '/services',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM services WHERE is_published = 1 ORDER BY display_order ASC, id ASC');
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

router.get(
  '/services/:slug',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const s = await db.get('SELECT * FROM services WHERE slug = ? AND is_published = 1', req.params.slug);
    if (!s) return res.status(404).json({ error: 'Service not found' });
    const related = await db.all(
      'SELECT id, slug, name, short_title, badge, summary, image_url FROM services WHERE is_published = 1 AND slug != ? ORDER BY display_order ASC LIMIT 4',
      s.slug
    );
    res.json({
      ...s,
      highlights: parseJsonSafe(s.highlights_json, []),
      curriculum: parseJsonSafe(s.curriculum_json, []),
      faqs: parseJsonSafe(s.faqs_json, []),
      relatedServices: related,
    });
  })
);

router.get(
  '/locations',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const q = String(req.query.q || '').trim().toLowerCase();
    const ring = String(req.query.ring || 'all');
    const tier = String(req.query.tier || 'all');

    let rows = await db.all(
      `SELECT l.*, lp.h1_heading, lp.seo_title, lp.meta_description, lp.image_url, lp.image_alt
       FROM locations l
       LEFT JOIN location_pages lp ON lp.location_id = l.id
       WHERE l.is_published = 1 AND l.is_within_20km = 1
       ORDER BY l.distance_km ASC, l.name ASC`
    );

    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.postcode.toLowerCase().includes(q) ||
          r.county.toLowerCase().includes(q)
      );
    }
    if (ring === '5' || ring === '0-5') rows = rows.filter((r) => r.distance_km <= 5);
    else if (ring === '10' || ring === '5-10') rows = rows.filter((r) => r.distance_km <= 10);
    else if (ring === '15' || ring === '10-15') rows = rows.filter((r) => r.distance_km <= 15);
    else if (ring === '20' || ring === '15-20') rows = rows.filter((r) => r.distance_km <= 20);

    if (tier !== 'all') rows = rows.filter((r) => r.tier === tier);

    res.json({
      centre: { lat: 53.9820173, lng: -1.5358488, address: 'Leeds Rd, Harrogate HG2 8AY, United Kingdom', radiusKm: 20 },
      count: rows.length,
      locations: rows,
    });
  })
);

router.get(
  '/locations/:slug',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const loc = await db.get(
      'SELECT * FROM locations WHERE slug = ? AND is_published = 1 AND is_within_20km = 1',
      req.params.slug
    );
    if (!loc) return res.status(404).json({ error: 'Location page not found' });

    const [page, allOthers, services] = await Promise.all([
      db.get('SELECT * FROM location_pages WHERE location_id = ?', loc.id),
      db.all(
        'SELECT id, slug, name, postcode, distance_km, direction, latitude, longitude, location_type FROM locations WHERE is_published = 1 AND id != ?',
        loc.id
      ),
      db.all(
        'SELECT id, slug, name, short_title, badge, summary, image_url FROM services WHERE is_published = 1 ORDER BY display_order ASC'
      ),
    ]);

    const nearbyLocations = allOthers
      .map((o) => ({
        ...o,
        proximityKm: haversineKm(loc.latitude, loc.longitude, o.latitude, o.longitude),
      }))
      .sort((a, b) => a.proximityKm - b.proximityKm)
      .slice(0, 6);

    res.json({
      location: loc,
      content: page
        ? {
            ...page,
            landmarks: parseJsonSafe(page.landmarks_json, []),
            faqs: parseJsonSafe(page.faqs_json, []),
          }
        : null,
      nearbyLocations,
      services,
    });
  })
);

router.get(
  '/reviews',
  asyncHandler(async (_req, res) => {
    const db = await getDb();
    const [reviews, settings] = await Promise.all([
      db.all('SELECT * FROM reviews WHERE is_published = 1 ORDER BY display_order ASC, id DESC'),
      getSettingsMap(db),
    ]);
    res.json({
      summary: {
        googleRating: Number(settings.google_rating || 5.0),
        googleReviewCount: Number(settings.google_review_count || 7),
        publishedCount: reviews.length,
      },
      reviews,
    });
  })
);

router.get(
  '/faqs',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const featuredOnly = req.query.featured === 'true';
    const rows = featuredOnly
      ? await db.all('SELECT * FROM faqs WHERE is_published = 1 AND is_featured = 1 ORDER BY display_order ASC, id ASC')
      : await db.all('SELECT * FROM faqs WHERE is_published = 1 ORDER BY display_order ASC, id ASC');
    res.json(rows);
  })
);

router.post(
  '/enquiries',
  formLimiter,
  asyncHandler(async (req, res) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check the highlighted form fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }
    const data = parsed.data;
    if (data.website_hp && data.website_hp.trim() !== '') {
      return res.status(201).json({ success: true, message: 'Thank you for your enquiry.' });
    }

    const db = await getDb();
    const info = await db.run(
      `INSERT INTO enquiries (full_name, email, phone, interested_service, location, message, source_page, status, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      sanitizeText(data.full_name),
      sanitizeText(data.email),
      sanitizeText(data.phone),
      sanitizeText(data.interested_service),
      sanitizeText(data.location),
      sanitizeText(data.message),
      sanitizeText(data.source_page || '/contact'),
      hashIp(req.ip)
    );

    res.status(201).json({
      success: true,
      id: Number(info.lastInsertRowid),
      message: 'Thank you! Your enquiry has been received. Your instructor will reply during operating hours.',
    });
  })
);

router.post(
  '/booking-requests',
  formLimiter,
  asyncHandler(async (req, res) => {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check the highlighted booking fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }
    const data = parsed.data;
    if (data.website_hp && data.website_hp.trim() !== '') {
      return res.status(201).json({ success: true, reference_code: 'NOV-REQ-OK', message: 'Booking request submitted.' });
    }

    const refCode = `NOV-${new Date().getFullYear()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const db = await getDb();
    const info = await db.run(
      `INSERT INTO booking_requests
        (reference_code, full_name, phone, email, lesson_type, preferred_date, preferred_time, pickup_location, additional_info, source_page, status, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      refCode,
      sanitizeText(data.full_name),
      sanitizeText(data.phone),
      sanitizeText(data.email),
      sanitizeText(data.lesson_type),
      sanitizeText(data.preferred_date),
      sanitizeText(data.preferred_time),
      sanitizeText(data.pickup_location),
      sanitizeText(data.additional_info),
      sanitizeText(data.source_page || '/book-lessons'),
      hashIp(req.ip)
    );

    res.status(201).json({
      success: true,
      id: Number(info.lastInsertRowid),
      reference_code: refCode,
      message: `Booking request ${refCode} received! Please note this is a request — Johnny will confirm your lesson slot directly via phone, WhatsApp, or email.`,
    });
  })
);

export function mountSeoEndpoints(app) {
  app.get(
    '/robots.txt',
    asyncHandler(async (req, res) => {
      const db = await getDb();
      const settings = await getSettingsMap(db);
      const origin = req.headers.host ? `${req.protocol}://${req.headers.host}` : env.siteUrl;
      const siteUrl = (settings.site_url && !settings.site_url.includes('localhost') ? settings.site_url : origin).replace(/\/+$/, '');
      res.type('text/plain').send(
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`
      );
    })
  );

  app.get(
    '/sitemap.xml',
    asyncHandler(async (req, res) => {
      const db = await getDb();
      const [settings, services, locations] = await Promise.all([
        getSettingsMap(db),
        db.all('SELECT slug, updated_at FROM services WHERE is_published = 1 ORDER BY display_order ASC'),
        db.all('SELECT slug, updated_at, tier FROM locations WHERE is_published = 1 AND is_within_20km = 1 ORDER BY distance_km ASC'),
      ]);
      if (settings.sitemap_enabled === 'false') {
        return res.status(404).type('text/plain').send('Sitemap disabled in settings.');
      }
      const origin = req.headers.host ? `${req.protocol}://${req.headers.host}` : env.siteUrl;
      const siteUrl = (settings.site_url && !settings.site_url.includes('localhost') ? settings.site_url : origin).replace(/\/+$/, '');
      const today = new Date().toISOString().slice(0, 10);

      const staticUrls = [
        { loc: '/', priority: '1.0', changefreq: 'weekly' },
        { loc: '/about', priority: '0.8', changefreq: 'monthly' },
        { loc: '/driving-lessons', priority: '0.9', changefreq: 'weekly' },
        { loc: '/areas-we-cover', priority: '0.9', changefreq: 'weekly' },
        { loc: '/reviews', priority: '0.8', changefreq: 'weekly' },
        { loc: '/faqs', priority: '0.7', changefreq: 'monthly' },
        { loc: '/contact', priority: '0.8', changefreq: 'monthly' },
        { loc: '/book-lessons', priority: '0.9', changefreq: 'weekly' },
        { loc: '/get-a-quote', priority: '0.8', changefreq: 'monthly' },
        { loc: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
        { loc: '/terms-and-conditions', priority: '0.3', changefreq: 'yearly' },
        { loc: '/cookie-policy', priority: '0.3', changefreq: 'yearly' },
      ];

      const urls = [
        ...staticUrls.map((u) => ({
          loc: `${siteUrl}${u.loc}`,
          lastmod: today,
          changefreq: u.changefreq,
          priority: u.priority,
        })),
        ...services.map((s) => ({
          loc: `${siteUrl}/driving-lessons/${s.slug}`,
          lastmod: (s.updated_at || today).slice(0, 10),
          changefreq: 'monthly',
          priority: '0.85',
        })),
        ...locations.map((l) => ({
          loc: `${siteUrl}/areas-we-cover/${l.slug}`,
          lastmod: (l.updated_at || today).slice(0, 10),
          changefreq: 'monthly',
          priority: l.tier === 'primary' ? '0.85' : '0.75',
        })),
      ];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map(
          (u) =>
            `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        )
        .join('\n')}\n</urlset>\n`;

      res.type('application/xml').send(xml);
    })
  );
}

export default router;
