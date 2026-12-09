import fs from 'node:fs';
import path from 'node:path';
import { env } from '../backend/src/config/env.js';

const backupFile = process.argv[2];
if (!backupFile) {
  console.error('Usage: node scripts/restore-db.mjs <path-to-backup.sqlite>');
  process.exit(1);
}

const resolvedBackup = path.isAbsolute(backupFile) ? backupFile : path.resolve(env.backupDir, backupFile);
if (!fs.existsSync(resolvedBackup)) {
  console.error(`Backup file not found: ${resolvedBackup}`);
  process.exit(1);
}

// Create a safety copy before overwriting
const safetyCopy = `${env.dbPath}.pre-restore-${Date.now()}.bak`;
if (fs.existsSync(env.dbPath)) {
  fs.copyFileSync(env.dbPath, safetyCopy);
  console.log(`Saved safety copy of current DB: ${safetyCopy}`);
}

// Remove stale WAL/SHM sidecar files before restore
for (const ext of ['-wal', '-shm']) {
  const sidecar = `${env.dbPath}${ext}`;
  if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
}

fs.copyFileSync(resolvedBackup, env.dbPath);
console.log(`Restored SQLite database from: ${resolvedBackup}`);
console.log('Restart the Node.js backend server to load the restored database.');
