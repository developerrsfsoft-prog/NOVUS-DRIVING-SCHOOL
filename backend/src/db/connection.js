import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';
import { env } from '../config/env.js';

let _db = null;

function normalizeRow(row, columns = null) {
  if (!row || typeof row !== 'object') return row;
  const out = {};
  if (Array.isArray(columns) && columns.length > 0) {
    for (let i = 0; i < columns.length; i++) {
      const v = row[i];
      out[columns[i]] = typeof v === 'bigint' ? Number(v) : v;
    }
    return out;
  }
  for (const [k, v] of Object.entries(row)) {
    out[k] = typeof v === 'bigint' ? Number(v) : v;
  }
  return out;
}

function createTursoAdapter() {
  const client = createClient({
    url: env.tursoDatabaseUrl,
    authToken: env.tursoAuthToken || undefined,
  });

  const adapter = {
    isTurso: true,
    client,
    async exec(sql) {
      const statements = sql
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !/^PRAGMA\s+journal_mode/i.test(s));
      if (statements.length === 0) return;
      return client.batch(statements, 'write');
    },
    async get(sql, ...params) {
      const rs = await client.execute({ sql, args: params });
      return rs.rows.length > 0 ? normalizeRow(rs.rows[0], rs.columns) : undefined;
    },
    async all(sql, ...params) {
      const rs = await client.execute({ sql, args: params });
      return rs.rows.map((r) => normalizeRow(r, rs.columns));
    },
    async run(sql, ...params) {
      const rs = await client.execute({ sql, args: params });
      return {
        lastInsertRowid: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : 0,
        changes: rs.rowsAffected ?? 0,
      };
    },
    async batch(statements) {
      return client.batch(statements, 'write');
    },
    async transaction(fn) {
      const tx = await client.transaction('write');
      const txDb = {
        isTurso: true,
        async get(sql, ...params) {
          const rs = await tx.execute({ sql, args: params });
          return rs.rows.length > 0 ? normalizeRow(rs.rows[0], rs.columns) : undefined;
        },
        async all(sql, ...params) {
          const rs = await tx.execute({ sql, args: params });
          return rs.rows.map((r) => normalizeRow(r, rs.columns));
        },
        async run(sql, ...params) {
          const rs = await tx.execute({ sql, args: params });
          return {
            lastInsertRowid: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : 0,
            changes: rs.rowsAffected ?? 0,
          };
        },
      };
      try {
        const res = await fn(txDb);
        await tx.commit();
        return res;
      } catch (err) {
        try {
          await tx.rollback();
        } catch (_) {}
        throw err;
      } finally {
        try {
          tx.close();
        } catch (_) {}
      }
    },
    async backupTo(targetFile) {
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      const tables = [
        'website_settings',
        'pages',
        'services',
        'locations',
        'location_pages',
        'reviews',
        'faqs',
        'enquiries',
        'booking_requests',
        'media',
        'seo_metadata',
        'redirects',
        'audit_logs',
      ];
      const dump = {
        engine: 'turso-libsql-sqlite',
        databaseUrl: env.tursoDatabaseUrl,
        exportedAt: new Date().toISOString(),
        tables: {},
      };
      for (const tbl of tables) {
        dump.tables[tbl] = await adapter.all(`SELECT * FROM ${tbl}`);
      }
      fs.writeFileSync(targetFile, JSON.stringify(dump, null, 2));
      return targetFile;
    },
  };

  return adapter;
}

async function createLocalSqliteAdapter() {
  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(path.dirname(env.dbPath), { recursive: true });
  const raw = new DatabaseSync(env.dbPath);
  raw.exec('PRAGMA foreign_keys = ON;');
  raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA busy_timeout = 5000;');

  const adapter = {
    isTurso: false,
    raw,
    async exec(sql) {
      return raw.exec(sql);
    },
    async get(sql, ...params) {
      const stmt = raw.prepare(sql);
      return normalizeRow(stmt.get(...params));
    },
    async all(sql, ...params) {
      const stmt = raw.prepare(sql);
      return stmt.all(...params).map(normalizeRow);
    },
    async run(sql, ...params) {
      const stmt = raw.prepare(sql);
      const info = stmt.run(...params);
      return {
        lastInsertRowid: Number(info.lastInsertRowid || 0),
        changes: Number(info.changes || 0),
      };
    },
    async batch(statements) {
      raw.exec('BEGIN IMMEDIATE');
      try {
        for (const s of statements) {
          raw.prepare(s.sql).run(...(s.args || []));
        }
        raw.exec('COMMIT');
      } catch (err) {
        try {
          raw.exec('ROLLBACK');
        } catch (_) {}
        throw err;
      }
    },
    async transaction(fn) {
      raw.exec('BEGIN IMMEDIATE');
      try {
        const res = await fn(adapter);
        raw.exec('COMMIT');
        return res;
      } catch (err) {
        try {
          raw.exec('ROLLBACK');
        } catch (_) {}
        throw err;
      }
    },
    async backupTo(targetFile) {
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      if (fs.existsSync(targetFile)) fs.unlinkSync(targetFile);
      const safePath = targetFile.replace(/'/g, "''");
      raw.exec(`VACUUM INTO '${safePath}'`);
      return targetFile;
    },
  };

  return adapter;
}

let _initPromise = null;

export async function getDb() {
  if (_db) return _db;
  if (!_initPromise) {
    _initPromise = (async () => {
      _db = env.tursoDatabaseUrl ? createTursoAdapter() : await createLocalSqliteAdapter();
      return _db;
    })();
  }
  return _initPromise;
}
