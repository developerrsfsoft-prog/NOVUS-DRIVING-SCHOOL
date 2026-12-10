import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from '../backend/src/db/connection.js';
import { runSeed } from '../backend/src/db/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const MANIFEST_PATH = path.join(PROJECT_ROOT, 'seo', 'location-images-manifest.json');

const db = await getDb();
if (!db.isTurso) {
  throw new Error('TURSO_DATABASE_URL is not configured in .env!');
}

console.log('Connected to Turso libSQL database! Running schema migrations and seed...');
const revCount = Number((await db.get('SELECT COUNT(*) as c FROM reviews'))?.c || 0);
if (revCount > 0 && revCount < 6) {
  await db.run('DELETE FROM reviews');
}
await runSeed();

// Ensure logo_url & all 76 location images + media library entries are synced cleanly in Turso
await db.run(
  "UPDATE website_settings SET value = '/images/novus-logo.png', updated_at = datetime('now') WHERE key = 'logo_url'"
);

const manifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'))
  : {};

const locations = await db.all('SELECT id, slug, name, county, postcode FROM locations WHERE is_within_20km = 1');
const batchStmts = [];
for (const loc of locations) {
  const imageUrl = `/images/locations/${loc.slug}.jpg`;
  const imageAlt = `${loc.name}, ${loc.county} (${loc.postcode}) — driving lessons area covered by Novus Driving School Harrogate`;
  batchStmts.push({
    sql: "UPDATE location_pages SET image_url = ?, image_alt = ?, updated_at = datetime('now') WHERE location_id = ?",
    args: [imageUrl, imageAlt, loc.id],
  });
  const info = manifest[loc.slug];
  batchStmts.push({
    sql: `INSERT OR IGNORE INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category)
          VALUES (?, ?, ?, 'image/jpeg', ?, ?, 'location')`,
    args: [
      `locations/${loc.slug}.jpg`,
      info?.commonsTitle ? info.commonsTitle.replace(/^File:/, '') : `${loc.name} Yorkshire HD.jpg`,
      imageUrl,
      info?.bytes || 0,
      imageAlt,
    ],
  });
}

// Run in batches of 50 for fast Turso network throughput
for (let i = 0; i < batchStmts.length; i += 50) {
  await db.batch(batchStmts.slice(i, i + 50));
}

// Verify all table counts directly on Turso
const tables = [
  'admins',
  'website_settings',
  'pages',
  'services',
  'locations',
  'location_pages',
  'reviews',
  'faqs',
  'media',
  'seo_metadata',
];
console.log('\n--- TURSO CLOUD SQLITE VERIFICATION ---');
for (const t of tables) {
  const row = await db.get(`SELECT COUNT(*) as c FROM ${t}`);
  console.log(`  ${t.padEnd(20)} : ${row.c}`);
}
const logoSetting = await db.get("SELECT value FROM website_settings WHERE key = 'logo_url'");
console.log(`  logo_url setting     : ${logoSetting?.value}`);
console.log('TURSO SYNC COMPLETE!');
