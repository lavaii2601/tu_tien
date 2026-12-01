import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** All runtime configuration comes from environment variables (Railway / .env). */
export const config = {
  port: Number(process.env.PORT ?? 3000),
  isProd: process.env.NODE_ENV === 'production',
  /** PostgreSQL connection string. Empty → file storage (local development only). */
  databaseUrl: process.env.DATABASE_URL ?? '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
  jwtTtl: process.env.JWT_TTL ?? '30d',
  dataDir: process.env.DATA_DIR ?? resolve(here, '../.data'),
  /** Built client (served by the same process in production — one Railway service). */
  clientDist: process.env.CLIENT_DIST ?? resolve(here, '../../client/dist'),
  corsOrigin: process.env.CORS_ORIGIN ?? '',
  maxCharactersPerAccount: Number(process.env.MAX_CHARACTERS ?? 5),
};

if (config.isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}
