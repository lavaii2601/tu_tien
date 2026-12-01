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

/** "Remember me" keeps the session in localStorage; otherwise it lives only in this tab (sessionStorage). */
function readStored(key: string): string | null {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

/** Thin REST client for the NestJS backend (account + cloud save). */
export class ApiClient {
  token: string | null = readStored(TOKEN_KEY);
  user: AccountUser | null = JSON.parse(readStored(USER_KEY) ?? 'null') as AccountUser | null;
  /** Called once when the server rejects the session (expired token, banned account). */
  onSessionLost: ((message: string) => void) | null = null;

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
    let json: Record<string, unknown> = {};
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      /* non-JSON error page (proxy, 502…) */
    }
    if (!res.ok) {
      // Nest's generic 500 text is English and says nothing useful to a player.
      const serverMsg = json.message === 'Internal server error' ? undefined : json.message;
      const msg = typeof serverMsg === 'string' ? serverMsg
        : Array.isArray(serverMsg) ? String(serverMsg[0])
          : res.status === 429 ? 'Thử quá nhiều lần, hãy đợi vài phút.'
            : res.status >= 500 ? 'Máy chủ đang gặp sự cố, hãy thử lại sau.' : `Lỗi ${res.status}`;
      // 401 = token expired/invalid; 403 on a logged-in call = account banned. Both end the session.
      const authCall = path.startsWith('/auth/login') || path.startsWith('/auth/register');
      if (!authCall && this.token && (res.status === 401 || res.status === 403)) {
        this.logout();
        this.onSessionLost?.(msg);
      }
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

  private remember(r: { token: string; user: AccountUser }, persist: boolean): AccountUser {
    this.clearStored();
    this.token = r.token;
    this.user = r.user;
    const store = persist ? localStorage : sessionStorage;
    store.setItem(TOKEN_KEY, r.token);
    store.setItem(USER_KEY, JSON.stringify(r.user));
    return r.user;
  }

  private clearStored(): void {
    for (const s of [localStorage, sessionStorage]) {
      s.removeItem(TOKEN_KEY);
      s.removeItem(USER_KEY);
    }
  }

  async register(username: string, password: string, persist = true): Promise<AccountUser> {
    return this.remember(await this.request('POST', '/auth/register', { username, password }), persist);
  }

  async login(username: string, password: string, persist = true): Promise<AccountUser> {
    return this.remember(await this.request('POST', '/auth/login', { username, password }), persist);
  }

  /** Confirms the stored session is still valid (and the account not banned). */
  async me(): Promise<AccountUser> {
    const u = await this.request<AccountUser>('GET', '/auth/me');
    this.user = u;
    return u;
  }

  logout(): void {
    this.token = null;
    this.user = null;
    this.clearStored();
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
