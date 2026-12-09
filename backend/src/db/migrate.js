import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function runMigrations() {
  const db = getDb();
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schemaSql);

  const existing = db.get('SELECT version FROM schema_migrations WHERE version = ?', '001_initial_schema');
  if (!existing) {
    db.run('INSERT INTO schema_migrations (version) VALUES (?)', '001_initial_schema');
  }
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runMigrations();
  console.log('SQLite migrations completed successfully (persistent database preserved).');
}
