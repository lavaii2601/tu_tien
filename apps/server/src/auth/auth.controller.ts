import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthRateLimitGuard } from '../common/rate-limit.guard.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { AuthService, type AuthResult, type AuthUser } from './auth.service.js';
import { CurrentUser, JwtGuard } from './jwt.guard.js';

const Credentials = z.object({
  username: z.string().trim().min(3, 'Tên đăng nhập tối thiểu 3 ký tự').max(24).regex(/^[\p{L}\p{N}_.]+$/u, 'Chỉ dùng chữ, số, "_" và "."'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128),
});
type Credentials = z.infer<typeof Credentials>;

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @UseGuards(AuthRateLimitGuard)
  register(@Body(new ZodPipe(Credentials)) body: Credentials): Promise<AuthResult> {
    return this.auth.register(body.username, body.password);
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(AuthRateLimitGuard)
  login(@Body(new ZodPipe(Credentials)) body: Credentials): Promise<AuthResult> {
    return this.auth.login(body.username, body.password);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }
}
