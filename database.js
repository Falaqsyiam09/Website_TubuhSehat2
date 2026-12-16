'use strict';
const path = require('node:path');
const { readFileSync, mkdirSync } = require('node:fs');

let storage;
let initializing;
const schema = () => readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

async function openStorage() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (connectionString) {
    const { Pool } = require('pg');
    const pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 8000, idleTimeoutMillis: 10000 });
    pool.on('error', () => console.error('Koneksi PostgreSQL terputus.'));
    async function transact(work) {
      const client = await pool.connect();
      let discard = false;
      try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        try { await client.query('ROLLBACK'); } catch { discard = true; }
        throw err;
      } finally {
        client.release(discard);
      }
    }
    try {
      await transact(async client => {
        await client.query('SELECT pg_advisory_xact_lock(193402857)');
        await client.query(schema());
      });
    } catch (err) {
      await pool.end();
      throw err;
    }
    return work => transact(client => work(async (sql, ...args) => (await client.query(sql, args)).rows[0]));
  }
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') throw Error('DATABASE_URL belum diatur.');
  const { DatabaseSync } = require('node:sqlite');
  const dir = process.env.AUTH_DATA_DIR || path.join(__dirname, 'data');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const sqlite = new DatabaseSync(path.join(dir, 'accounts.sqlite3'));
  sqlite.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  sqlite.exec(schema());
  let queue = Promise.resolve();
  return work => {
    const job = queue.then(async () => {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const value = await work((sql, ...args) => sqlite.prepare(sql).get(
          Object.fromEntries(args.map((arg, i) => [String(i + 1), arg]))
        ));
        sqlite.exec('COMMIT');
        return value;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    });
    queue = job.catch(() => {});
    return job;
  };
}

async function transaction(work) {
  if (!storage) {
    initializing ||= openStorage().finally(() => { initializing = null; });
    storage = await initializing;
  }
  return storage(work);
}
const one = (sql, ...args) => transaction(query => query(sql, ...args));
module.exports = { transaction, one };
