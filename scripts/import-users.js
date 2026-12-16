'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { transaction } = require('../database');

async function migrate() {
  const env = path.resolve('.env');
  if (fs.existsSync(env)) process.loadEnvFile(env);
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) throw Error('Isi DATABASE_URL untuk PostgreSQL tujuan.');
  if (!process.argv[2]) throw Error('Gunakan node scripts/import-users.js lokasi/accounts.sqlite3');
  const db = new DatabaseSync(process.argv[2], { readOnly: true });
  try {
    const users = db.prepare('SELECT id,name,email,salt,password_hash,google_sub FROM users').all();
    await transaction(async query => {
      for (const u of users) {
        const added = await query(`INSERT INTO users (id,name,email,salt,password_hash,google_sub)
          VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING id`,
          u.id, u.name, u.email, u.salt, u.password_hash, u.google_sub);
        if (added) continue;
        const row = await query('SELECT * FROM users WHERE id = $1', u.id);
        if (!row || Object.keys(u).some(key => row[key] !== u[key])) throw Error('Konflik akun. Seluruh impor dibatalkan.');
      }
    });
    console.log('Impor selesai. Jumlah akun sumber: ' + users.length);
  } finally {
    db.close();
  }
}
migrate().catch(err => { console.error('Impor gagal:', err.code || err.message); process.exitCode = 1; });
