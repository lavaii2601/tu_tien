import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import type { AuthUser } from '../auth/auth.service.js';
import { CurrentUser, JwtGuard } from '../auth/jwt.guard.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { AdminGuard } from './admin.guard.js';
import { AdminService } from './admin.service.js';

const OverviewQuery = z.object({
  days: z.coerce.number().int().refine((v) => [0, 7, 30, 90].includes(v), 'days phải là 0, 7, 30 hoặc 90').default(30),
  /** Viewer's offset from UTC in minutes (east positive), for bucketing signups by local day. */
  tz: z.coerce.number().int().min(-840).max(840).default(0),
});
const ListQuery = z.object({
  search: z.string().trim().max(64).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
});
const CharacterQuery = ListQuery.extend({ accountId: z.uuid().optional().or(z.literal('').transform(() => undefined)) });
const PageQuery = ListQuery.pick({ page: true });
const BanBody = z.object({ reason: z.string().trim().min(1, 'Hãy ghi lý do khóa').max(200) });

/** Admin API. Every route needs a valid token whose account has role = 'admin'. */
@Controller('admin')
@UseGuards(JwtGuard, AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }

  @Get('overview')
  overview(@Query(new ZodPipe(OverviewQuery)) q: z.infer<typeof OverviewQuery>) {
    return this.admin.overview(q.days, q.tz);
  }

  @Get('accounts')
  accounts(@Query(new ZodPipe(ListQuery)) q: z.infer<typeof ListQuery>) {
    return this.admin.listAccounts(q.search, q.page);
  }

  @Post('accounts/:id/ban')
  @HttpCode(200)
  ban(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string, @Body(new ZodPipe(BanBody)) body: z.infer<typeof BanBody>) {
    return this.admin.ban(user, id, body.reason);
  }

  @Post('accounts/:id/unban')
  @HttpCode(200)
  unban(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.unban(user, id);
  }

  @Get('characters')
  characters(@Query(new ZodPipe(CharacterQuery)) q: z.infer<typeof CharacterQuery>) {
    return this.admin.listCharacters(q.search, q.accountId, q.page);
  }

  @Get('characters/:id')
  character(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.getCharacter(id);
  }

  @Delete('characters/:id')
  deleteCharacter(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.admin.deleteCharacter(user, id);
  }

  @Get('audit')
  audit(@Query(new ZodPipe(PageQuery)) q: z.infer<typeof PageQuery>) {
    return this.admin.listAudit(q.page);
  }
}
