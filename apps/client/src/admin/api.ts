import type { AdminAccount, AdminCharacterDetail, AdminCharacterRow, AdminOverview, AuditEntry, Page } from '@tmvd/shared';
import { API_BASE } from '../config';

const TOKEN_KEY = 'tmvd.admin.token';

export class AdminApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export interface AdminUser {
  id: string;
  username: string;
  role: 'player' | 'admin';
}

/** REST client for /api/admin. Kept separate from the game's ApiClient (own token slot). */
export class AdminApi {
  token: string | null = sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
  /** Called when the server says the session is no longer valid for admin use. */
  onAuthLost: (message: string) => void = () => {};

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new AdminApiError('Không kết nối được máy chủ.', 0);
    }
    const text = await res.text();
    let json: Record<string, unknown> = {};
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      /* non-JSON error page */
    }
    if (!res.ok) {
      const msg = typeof json.message === 'string' ? json.message : `Lỗi ${res.status}`;
      if ((res.status === 401 || res.status === 403) && path !== '/auth/login') {
        this.logout();
        this.onAuthLost(msg);
      }
      throw new AdminApiError(msg, res.status);
    }
    return json as T;
  }

  async login(username: string, password: string, remember: boolean): Promise<AdminUser> {
    const r = await this.request<{ token: string; user: AdminUser }>('POST', '/auth/login', { username, password });
    if (r.user.role !== 'admin') throw new AdminApiError('Tài khoản này không có quyền quản trị.', 403);
    this.token = r.token;
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, r.token);
    return r.user;
  }

  logout(): void {
    this.token = null;
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  me(): Promise<AdminUser> {
    return this.request('GET', '/admin/me');
  }

  overview(days: number): Promise<AdminOverview> {
    const tz = -new Date().getTimezoneOffset();
    return this.request('GET', `/admin/overview?days=${days}&tz=${tz}`);
  }

  accounts(search: string, page: number): Promise<Page<AdminAccount>> {
    return this.request('GET', `/admin/accounts?${new URLSearchParams({ search, page: String(page) })}`);
  }

  ban(id: string, reason: string): Promise<{ ok: true }> {
    return this.request('POST', `/admin/accounts/${encodeURIComponent(id)}/ban`, { reason });
  }

  unban(id: string): Promise<{ ok: true }> {
    return this.request('POST', `/admin/accounts/${encodeURIComponent(id)}/unban`);
  }

  characters(search: string, accountId: string, page: number): Promise<Page<AdminCharacterRow>> {
    return this.request('GET', `/admin/characters?${new URLSearchParams({ search, accountId, page: String(page) })}`);
  }

  character(id: string): Promise<AdminCharacterDetail> {
    return this.request('GET', `/admin/characters/${encodeURIComponent(id)}`);
  }

  deleteCharacter(id: string): Promise<{ ok: true }> {
    return this.request('DELETE', `/admin/characters/${encodeURIComponent(id)}`);
  }

  audit(page: number): Promise<Page<AuditEntry>> {
    return this.request('GET', `/admin/audit?page=${page}`);
  }
}
