import { HttpException, HttpStatus, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/**
 * Small in-memory limiter for credential endpoints (brute-force protection).
 * Single instance only — move to Redis together with multiplayer scaling.
 */
@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private static readonly WINDOW_MS = 10 * 60 * 1000;
  private static readonly MAX = 20;
  private readonly hits = new Map<string, number[]>();

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<Request>();
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const list = (this.hits.get(key) ?? []).filter((t) => now - t < AuthRateLimitGuard.WINDOW_MS);
    list.push(now);
    this.hits.set(key, list);
    if (this.hits.size > 10_000) this.hits.clear();
    if (list.length > AuthRateLimitGuard.MAX) {
      throw new HttpException('Thử quá nhiều lần, hãy đợi vài phút.', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
