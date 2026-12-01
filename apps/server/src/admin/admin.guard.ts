import { ForbiddenException, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUser } from '../auth/auth.service.js';

/** Use after JwtGuard (which loads the account fresh, so a revoked role stops working immediately). */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const user = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>().user;
    if (user?.role !== 'admin') throw new ForbiddenException('Cần quyền quản trị.');
    return true;
  }
}
