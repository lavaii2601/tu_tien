import type { SaveData, SaveSummary } from '@tmvd/shared';
import { API_BASE } from '../../config';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export interface AccountUser {
  id: string;
  username: string;
}

export interface CloudCharacter {
  id: string;
  name: string;
  level: number;
  summary: SaveSummary;
  version: number;
  updatedAt: string;
}

const TOKEN_KEY = 'tmvd.token';
const USER_KEY = 'tmvd.user';

/** Thin REST client for the NestJS backend (account + cloud save). */
export class ApiClient {
  token: string | null = localStorage.getItem(TOKEN_KEY);
  user: AccountUser | null = JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as AccountUser | null;

  get loggedIn(): boolean {
    return !!this.token;
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError('Không kết nối được máy chủ.', 0);
    }
    const text = await res.text();
    const json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    if (!res.ok) {
      if (res.status === 401) this.logout();
      const msg = typeof json.message === 'string' ? json.message : Array.isArray(json.message) ? String(json.message[0]) : `Lỗi ${res.status}`;
      throw new ApiError(msg, res.status);
    }
    return json as T;
  }

  async health(): Promise<boolean> {
    try {
      await this.request('GET', '/health');
      return true;
    } catch {
      return false;
    }
  }

  private remember(r: { token: string; user: AccountUser }): AccountUser {
    this.token = r.token;
    this.user = r.user;
    localStorage.setItem(TOKEN_KEY, r.token);
    localStorage.setItem(USER_KEY, JSON.stringify(r.user));
    return r.user;
  }

  async register(username: string, password: string): Promise<AccountUser> {
    return this.remember(await this.request('POST', '/auth/register', { username, password }));
  }

  async login(username: string, password: string): Promise<AccountUser> {
    return this.remember(await this.request('POST', '/auth/login', { username, password }));
  }

  logout(): void {
    this.token = null;
    this.user = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  listCharacters(): Promise<CloudCharacter[]> {
    return this.request('GET', '/characters');
  }

  getCharacter(id: string): Promise<{ id: string; version: number; data: SaveData }> {
    return this.request('GET', `/characters/${encodeURIComponent(id)}`);
  }

  createCharacter(data: SaveData): Promise<{ id: string; version: number }> {
    return this.request('POST', '/characters', { data });
  }

  saveCharacter(id: string, data: SaveData, version: number): Promise<{ id: string; version: number }> {
    return this.request('PUT', `/characters/${encodeURIComponent(id)}`, { data, version });
  }

  deleteCharacter(id: string): Promise<{ ok: boolean }> {
    return this.request('DELETE', `/characters/${encodeURIComponent(id)}`);
  }
}
