import { Controller, Get, Inject } from '@nestjs/common';
import { SAVE_VERSION } from '@tmvd/shared';
import { STORAGE, type Storage } from './storage/storage.types.js';

@Controller('health')
export class HealthController {
  constructor(@Inject(STORAGE) private readonly storage: Storage) {}

  @Get()
  health() {
    return { ok: true, storage: this.storage.kind, saveVersion: SAVE_VERSION, time: new Date().toISOString() };
  }
}
