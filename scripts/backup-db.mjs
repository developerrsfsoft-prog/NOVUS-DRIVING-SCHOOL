import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from '../backend/src/db/connection.js';
import { env } from '../backend/src/config/env.js';

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const target = path.join(env.backupDir, `novus-backup-${stamp}.sqlite`);
fs.mkdirSync(env.backupDir, { recursive: true });

const db = getDb();
db.backupTo(target);
const sizeKb = Math.round(fs.statSync(target).size / 1024);
console.log(`SQLite backup created successfully: ${target} (${sizeKb} KB)`);
