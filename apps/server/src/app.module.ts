import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CharactersModule } from './characters/characters.module.js';
import { HealthController } from './health.controller.js';
import { StorageModule } from './storage/storage.module.js';

/**
 * Modular monolith. Feature modules are independent and talk through injected services:
 *   storage    — persistence port (PostgreSQL / local file)
 *   auth       — accounts, password hashing, JWT
 *   characters — cloud saves validated with the shared SaveSchema
 *   admin      — dashboard API (role = 'admin'): statistics, accounts, bans, characters, audit log
 * Planned (see docs/ROADMAP.md): realtime (WebSocket gateway + Redis), leaderboard, guilds, market.
 */
@Module({
  imports: [StorageModule, AuthModule, CharactersModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}
