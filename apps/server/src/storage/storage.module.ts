import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { config } from '../config.js';
import { createStorage } from './create-storage.js';
import { STORAGE, type Storage } from './storage.types.js';

/** Chooses the persistence adapter: PostgreSQL when DATABASE_URL is set, else a local JSON file. */
@Global()
@Module({
  providers: [
    {
      provide: STORAGE,
      useFactory: async (): Promise<Storage> => {
        const log = new Logger('Storage');
        const storage = await createStorage();
        log.log(storage.kind === 'postgres' ? 'Using PostgreSQL' : `Using file storage at ${config.dataDir} (development only)`);
        if (storage.kind === 'file' && config.isProd) log.warn('DATABASE_URL is not set in production — saves are stored on local disk!');
        return storage;
      },
    },
  ],
  exports: [STORAGE],
})
export class StorageModule implements OnApplicationShutdown {
  constructor(@Inject(STORAGE) private readonly storage: Storage) {}

  async onApplicationShutdown(): Promise<void> {
    await this.storage.close();
  }
}
