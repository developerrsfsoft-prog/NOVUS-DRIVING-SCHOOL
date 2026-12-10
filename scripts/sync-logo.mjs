import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from '../backend/src/db/connection.js';
import { runMigrations } from '../backend/src/db/migrate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const logoFile = path.join(PROJECT_ROOT, 'frontend', 'public', 'images', 'novus-logo.png');
const sizeBytes = fs.statSync(logoFile).size;

runMigrations();
const db = getDb();

db.run(
  "UPDATE website_settings SET value = '/images/novus-logo.png', updated_at = datetime('now') WHERE key = 'logo_url'"
);

const existing = db.get("SELECT id FROM media WHERE filename = 'novus-logo.png'");
if (!existing) {
  db.run(
    `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category)
     VALUES ('novus-logo.png', 'Novus Driving School Official Logo.png', '/images/novus-logo.png', 'image/png', ?, 'Novus Driving School Official Logo', 'branding')`,
    sizeBytes
  );
} else {
  db.run(
    `UPDATE media SET url = '/images/novus-logo.png', size_bytes = ?, category = 'branding' WHERE id = ?`,
    sizeBytes,
    existing.id
  );
}

console.log('SQLite logo_url:', db.get("SELECT key, value FROM website_settings WHERE key = 'logo_url'"));
