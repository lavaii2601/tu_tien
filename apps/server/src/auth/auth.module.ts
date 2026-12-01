import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { config } from '../config.js';
import { AuthRateLimitGuard } from '../common/rate-limit.guard.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtGuard } from './jwt.guard.js';

@Module({
  imports: [JwtModule.register({ secret: config.jwtSecret, signOptions: { expiresIn: config.jwtTtl as never } })],
  controllers: [AuthController],
  providers: [AuthService, JwtGuard, AuthRateLimitGuard],
  exports: [AuthService, JwtGuard],
})
export class AuthModule {}
