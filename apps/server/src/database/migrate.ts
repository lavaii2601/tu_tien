/** Standalone migration runner: `npm run migrate -w @tmvd/server` (needs DATABASE_URL). */
import pg from 'pg';
import { config } from '../config.js';
import { runMigrations } from './pg.storage.js';

if (!config.databaseUrl) {
  console.error('DATABASE_URL is not set — nothing to migrate.');
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: config.databaseUrl, ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined });
try {
  await runMigrations(pool);
  console.log('Database is up to date.');
} finally {
  await pool.end();
}
