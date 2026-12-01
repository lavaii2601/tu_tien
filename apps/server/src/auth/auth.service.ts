import { ConflictException, ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AccountRole } from '@tmvd/shared';
import { STORAGE, UsernameTakenError, type AccountRecord, type Storage } from '../storage/storage.types.js';
import { hashPassword, verifyPassword } from './password.js';

export interface AuthUser {
  id: string;
  username: string;
  role: AccountRole;
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

const bannedMessage = (a: AccountRecord) => `Tài khoản đã bị khóa${a.banReason ? `: ${a.banReason}` : '.'}`;

@Injectable()
export class AuthService {
  constructor(@Inject(STORAGE) private readonly storage: Storage, private readonly jwt: JwtService) {}

  async register(username: string, password: string): Promise<AuthResult> {
    try {
      const acc = await this.storage.createAccount(username, await hashPassword(password));
      await this.storage.touchLogin(acc.id);
      return this.issue(acc);
    } catch (err) {
      if (err instanceof UsernameTakenError) throw new ConflictException('Tên đăng nhập đã tồn tại.');
      throw err;
    }
  }

  async login(username: string, password: string): Promise<AuthResult> {
    const acc = await this.storage.findAccountByUsername(username);
    // Always run the hash to keep timing similar for unknown usernames.
    const ok = acc ? await verifyPassword(password, acc.passwordHash) : (await hashPassword(password), false);
    if (!acc || !ok) throw new UnauthorizedException('Sai tên đăng nhập hoặc mật khẩu.');
    if (acc.bannedAt) throw new ForbiddenException(bannedMessage(acc));
    await this.storage.touchLogin(acc.id);
    return this.issue(acc);
  }

  /**
   * Verifies the token and re-reads the account, so a ban or role change takes effect on the
   * very next request instead of when the 30-day token expires.
   */
  async verify(token: string): Promise<AuthUser> {
    let sub: string;
    try {
      sub = (await this.jwt.verifyAsync<{ sub: string }>(token)).sub;
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn.');
    }
    const acc = await this.storage.findAccountById(sub);
    if (!acc) throw new UnauthorizedException('Tài khoản không còn tồn tại.');
    if (acc.bannedAt) throw new ForbiddenException(bannedMessage(acc));
    return { id: acc.id, username: acc.username, role: acc.role };
  }

  private async issue(acc: AccountRecord): Promise<AuthResult> {
    const token = await this.jwt.signAsync({ sub: acc.id, username: acc.username });
    return { token, user: { id: acc.id, username: acc.username, role: acc.role } };
  }
}
