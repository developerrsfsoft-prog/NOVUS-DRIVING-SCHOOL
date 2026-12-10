import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from '../backend/src/db/connection.js';
import { runMigrations } from '../backend/src/db/migrate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const MANIFEST_PATH = path.join(PROJECT_ROOT, 'seo', 'location-images-manifest.json');
const FRONTEND_LOC_DIR = path.join(PROJECT_ROOT, 'frontend', 'public', 'images', 'locations');
const VERIFIED_JSON_PATH = path.join(PROJECT_ROOT, 'frontend', 'public', 'data', 'verified-locations.json');
const VERIFIED_TS_PATH = path.join(PROJECT_ROOT, 'frontend', 'src', 'data', 'verifiedLocations.ts');

runMigrations();
const db = getDb();

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

// 1. Update every location_pages row in SQLite & register in media table
const rows = db.all(
  `SELECT l.id, l.slug, l.name, l.county, l.postcode
   FROM locations l
   WHERE l.is_within_20km = 1
   ORDER BY l.distance_km ASC`
);

let updatedPages = 0;
let addedMedia = 0;

for (const loc of rows) {
  const filePath = path.join(FRONTEND_LOC_DIR, `${loc.slug}.jpg`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing local image for ${loc.slug}: ${filePath}`);
  }
  const stat = fs.statSync(filePath);
  const imageUrl = `/images/locations/${loc.slug}.jpg`;
  const imageAlt = `${loc.name}, ${loc.county} (${loc.postcode}) — driving lessons area covered by Novus Driving School Harrogate`;

  db.run(
    `UPDATE location_pages
     SET image_url = ?, image_alt = ?, updated_at = datetime('now')
     WHERE location_id = ?`,
    imageUrl,
    imageAlt,
    loc.id
  );
  updatedPages++;

  const mediaFilename = `locations/${loc.slug}.jpg`;
  const existingMedia = db.get('SELECT id FROM media WHERE filename = ? OR url = ?', mediaFilename, imageUrl);
  if (!existingMedia) {
    const info = manifest[loc.slug];
    db.run(
      `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      mediaFilename,
      info?.commonsTitle ? info.commonsTitle.replace(/^File:/, '') : `${loc.name} Yorkshire HD.jpg`,
      imageUrl,
      'image/jpeg',
      stat.size,
      imageAlt,
      'location'
    );
    addedMedia++;
  } else {
    db.run(
      `UPDATE media SET url = ?, size_bytes = ?, alt_text = ?, category = 'location' WHERE id = ?`,
      imageUrl,
      stat.size,
      imageAlt,
      existingMedia.id
    );
  }
}

// 2. Sync frontend/public/data/verified-locations.json
if (fs.existsSync(VERIFIED_JSON_PATH)) {
  const list = JSON.parse(fs.readFileSync(VERIFIED_JSON_PATH, 'utf-8'));
  const updatedList = list.map((item) => ({
    ...item,
    image_url: `/images/locations/${item.slug}.jpg`,
    image_alt: `${item.name}, ${item.county} (${item.postcode}) — driving lessons area covered by Novus Driving School Harrogate`,
  }));
  fs.writeFileSync(VERIFIED_JSON_PATH, JSON.stringify(updatedList));
  console.log(`Updated ${updatedList.length} records in frontend/public/data/verified-locations.json`);
}

// 3. Sync PRIMARY_LOCATIONS in frontend/src/data/verifiedLocations.ts
const tsSrc = fs.readFileSync(VERIFIED_TS_PATH, 'utf-8');
const fullRows = db.all(
  `SELECT l.id, l.location_code, l.slug, l.name, l.location_type, l.county, l.postcode,
          l.latitude, l.longitude, l.distance_km, l.direction, l.tier, l.is_within_20km,
          l.main_keyword, l.supporting_keywords, l.is_published, lp.image_url, lp.image_alt
   FROM locations l
   LEFT JOIN location_pages lp ON lp.location_id = l.id
   WHERE l.is_published = 1 AND l.tier = 'primary' AND l.is_within_20km = 1
   ORDER BY l.distance_km ASC`
);

const updatedTs = tsSrc.replace(
  /export const PRIMARY_LOCATIONS: LocationItem\[] = \[[\s\S]*?\];/,
  `export const PRIMARY_LOCATIONS: LocationItem[] = ${JSON.stringify(fullRows, null, 2)};`
);
fs.writeFileSync(VERIFIED_TS_PATH, updatedTs);

console.log(`SQLite sync complete: ${updatedPages} location_pages updated, ${addedMedia} new media rows inserted, PRIMARY_LOCATIONS synced (${fullRows.length} items).`);
