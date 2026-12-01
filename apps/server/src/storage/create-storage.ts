import { config } from '../config.js';
import { PgStorage } from '../database/pg.storage.js';
import { FileStorage } from './file.storage.js';
import type { Storage } from './storage.types.js';

/** PostgreSQL when DATABASE_URL is set, else a local JSON file. Runs migrations / loads the file. */
export async function createStorage(): Promise<Storage> {
  const storage: Storage = config.databaseUrl ? new PgStorage(config.databaseUrl, config.databaseSsl) : new FileStorage(config.dataDir);
  await storage.init();
  return storage;
}
