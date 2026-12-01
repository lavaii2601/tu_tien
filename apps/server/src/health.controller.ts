import { Controller, Get, Inject, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SAVE_VERSION } from '@tmvd/shared';
import { STORAGE, type Storage } from './storage/storage.types.js';

@Controller('health')
export class HealthController {
  constructor(@Inject(STORAGE) private readonly storage: Storage) {}

  /**
   * Live check: database reachable and schema complete. 503 otherwise, so a broken
   * deploy fails Railway's health check instead of serving "Internal server error".
   */
  @Get()
  async health(@Res({ passthrough: true }) res: Response) {
    const db = await this.storage.health();
    if (!db.ok) res.status(503);
    return { ok: db.ok, storage: this.storage.kind, db, saveVersion: SAVE_VERSION, time: new Date().toISOString() };
  }
}
