import mysql from 'mysql2/promise';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DB_CLIENT = (process.env.DB_CLIENT || 'mysql').toLowerCase();
const DB_FALLBACK_SQLITE = String(process.env.DB_FALLBACK_SQLITE || 'true').toLowerCase() === 'true';
const SQLITE_PATH = path.resolve(__dirname, '../../database/campusconnect_local.sqlite');

let mode = 'uninitialized';
let mysqlPool = null;
let sqliteDb = null;

function normalizeParams(params = []) {
  return params.map((val) => {
    if (val === undefined) return null;
    if (typeof val === 'boolean') return val ? 1 : 0;
    if (val instanceof Date) return val.toISOString().slice(0, 19).replace('T', ' ');
    return val;
  });
}

function adaptSqlForSqlite(sql) {
  return sql
    .replace(/\bFOR\s+UPDATE\b/gi, '')
    .replace(/\bNOW\(\)/gi, 'CURRENT_TIMESTAMP')
    .replace(/\bCURDATE\(\)/gi, "date('now', 'localtime')");
}

function createSqliteExecutor(db) {
  return {
    async query(sql, params = []) {
      const adapted = adaptSqlForSqlite(sql).trim();
      const safeParams = normalizeParams(params);
      const isRead = /^(SELECT|PRAGMA|WITH)\b/i.test(adapted);
      const stmt = db.prepare(adapted);
      if (isRead) {
        const rows = stmt.all(...safeParams);
        return [rows];
      }
      const info = stmt.run(...safeParams);
      return [
        {
          insertId: Number(info.lastInsertRowid || 0),
          affectedRows: Number(info.changes || 0),
        },
      ];
    },
  };
}

export async function initDatabaseConnection() {
  if (mode !== 'uninitialized') return mode;

  if (DB_CLIENT === 'mysql') {
    try {
      const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'campusconnect_au',
        waitForConnections: true,
        connectionLimit: 15,
        queueLimit: 0,
        timezone: '+05:30',
      });
      await pool.query('SELECT 1');
      mysqlPool = pool;
      mode = 'mysql';
      console.log(`[DB] Connected to MySQL (${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME || 'campusconnect_au'})`);
      return mode;
    } catch (err) {
      if (!DB_FALLBACK_SQLITE) {
        throw err;
      }
      console.warn(`[DB] MySQL unavailable (${err.code || err.message}). Activating local relational SQLite fallback at ${SQLITE_PATH}`);
    }
  }

  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(path.dirname(SQLITE_PATH), { recursive: true });
  sqliteDb = new DatabaseSync(SQLITE_PATH);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec('PRAGMA busy_timeout = 5000;');
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  mode = 'sqlite-fallback';
  console.log(`[DB] Connected to local SQLite relational fallback (${SQLITE_PATH})`);
  return mode;
}

export function getDbMode() {
  return mode;
}

export function getSqliteRaw() {
  return sqliteDb;
}

export function getMysqlPool() {
  return mysqlPool;
}

export async function query(sql, params = []) {
  await initDatabaseConnection();
  if (mode === 'mysql') {
    return mysqlPool.query(sql, normalizeParams(params));
  }
  return createSqliteExecutor(sqliteDb).query(sql, params);
}

export async function withTransaction(workFn) {
  await initDatabaseConnection();
  if (mode === 'mysql') {
    const conn = await mysqlPool.getConnection();
    try {
      await conn.beginTransaction();
      const tx = {
        query: (sql, params = []) => conn.query(sql, normalizeParams(params)),
      };
      const result = await workFn(tx);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  sqliteDb.exec('BEGIN IMMEDIATE;');
  try {
    const tx = createSqliteExecutor(sqliteDb);
    const result = await workFn(tx);
    sqliteDb.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      sqliteDb.exec('ROLLBACK;');
    } catch {
      // ignore rollback errors if already rolled back
    }
    throw err;
  }
}

export default {
  initDatabaseConnection,
  getDbMode,
  getSqliteRaw,
  getMysqlPool,
  query,
  withTransaction,
};
