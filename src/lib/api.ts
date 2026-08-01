import func2url from '../../backend/func2url.json';

export const AUTH_URL = func2url.auth;
export const PROGRESS_URL = func2url.progress;

const TOKEN_KEY = 'kage_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export interface User {
  id: number;
  email: string | null;
  username: string;
  avatar_url: string | null;
  auth_provider: string;
}

export interface ProgressItem {
  title_id: number;
  title_name: string;
  cover_url: string | null;
  last_volume: number;
  last_chapter: number;
  total_chapters: number;
  status: string;
  updated_at: string | null;
}

async function authRequest(action: string, payload: Record<string, unknown> = {}) {
  const res = await fetch(AUTH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'request_failed');
  return data as { user: User; token: string };
}

export const apiRegister = (email: string, password: string, username: string) =>
  authRequest('register', { email, password, username });

export const apiLogin = (email: string, password: string) =>
  authRequest('login', { email, password });

export const apiTelegram = (telegram: Record<string, unknown>) =>
  authRequest('telegram', { telegram });

export async function apiMe(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(AUTH_URL, { headers: { 'X-Auth-Token': token } });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user as User;
}

export async function apiLogout() {
  const token = getToken();
  if (token) {
    await fetch(AUTH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Auth-Token': token },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {});
  }
  clearToken();
}

export async function fetchProgress(): Promise<ProgressItem[]> {
  const token = getToken();
  if (!token) return [];
  const res = await fetch(PROGRESS_URL, { headers: { 'X-Auth-Token': token } });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.items || []) as ProgressItem[];
}

export async function saveProgress(item: Partial<ProgressItem> & { title_id: number }) {
  const token = getToken();
  if (!token) return false;
  const res = await fetch(PROGRESS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Auth-Token': token },
    body: JSON.stringify(item),
  });
  return res.ok;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  desc: string;
  earned: boolean;
}

export interface ReaderStats {
  level: number;
  exp: number;
  in_level: number;
  to_next: number;
  remaining: number;
  chapters_read: number;
  titles_count: number;
  finished_count: number;
  active_days: number;
  badges: Badge[];
}

export async function fetchStats(): Promise<ReaderStats | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${PROGRESS_URL}?action=stats`, {
    headers: { 'X-Auth-Token': token },
  });
  if (!res.ok) return null;
  return res.json();
}
