import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';

let _db = null;

function normalizeRow(row) {
  if (!row || typeof row !== 'object') return row;
  return { ...row };
}

export function getDb() {
  if (_db) return _db;
  fs.mkdirSync(path.dirname(env.dbPath), { recursive: true });
  const raw = new DatabaseSync(env.dbPath);
  raw.exec('PRAGMA foreign_keys = ON;');
  raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA busy_timeout = 5000;');

  _db = {
    raw,
    exec(sql) {
      return raw.exec(sql);
    },
    get(sql, ...params) {
      const stmt = raw.prepare(sql);
      return normalizeRow(stmt.get(...params));
    },
    all(sql, ...params) {
      const stmt = raw.prepare(sql);
      return stmt.all(...params).map(normalizeRow);
    },
    run(sql, ...params) {
      const stmt = raw.prepare(sql);
      return stmt.run(...params);
    },
    transaction(fn) {
      raw.exec('BEGIN IMMEDIATE');
      try {
        const res = fn();
        raw.exec('COMMIT');
        return res;
      } catch (err) {
        try {
          raw.exec('ROLLBACK');
        } catch (_) {}
        throw err;
      }
    },
    backupTo(targetFile) {
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      if (fs.existsSync(targetFile)) fs.unlinkSync(targetFile);
      const safePath = targetFile.replace(/'/g, "''");
      raw.exec(`VACUUM INTO '${safePath}'`);
      return targetFile;
    },
  };
  return _db;
}
