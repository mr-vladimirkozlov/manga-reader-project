import func2url from '../../backend/func2url.json';

export const ADMIN_URL = func2url.admin;
const ADMIN_TOKEN_KEY = 'kage_admin_token';

export const getAdminToken = () => localStorage.getItem(ADMIN_TOKEN_KEY);
export const setAdminToken = (t: string) => localStorage.setItem(ADMIN_TOKEN_KEY, t);
export const clearAdminToken = () => localStorage.removeItem(ADMIN_TOKEN_KEY);

export interface AdminTitle {
  id?: number;
  name: string;
  original: string;
  cover_url: string;
  type: string;
  status: string;
  rating: number;
  year: number | null;
  author: string;
  chapters: number;
  genres: string;
  description: string;
  is_published: boolean;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string | null;
  provider: string;
  is_admin: boolean;
  created_at: string | null;
}

export interface Overview {
  stats: {
    users: number;
    telegram_users: number;
    titles: number;
    chapters_read: number;
    active_readers: number;
  };
  popular: { name: string; readers: number }[];
  settings: { telegram_bot_username: string; site_name: string };
}

async function req(payload: Record<string, unknown>, auth = true) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = getAdminToken();
    if (t) headers['X-Admin-Token'] = t;
  }
  const res = await fetch(ADMIN_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'request_failed');
  return data;
}

export const adminLogin = async (password: string): Promise<string> => {
  const data = await req({ action: 'login', password }, false);
  setAdminToken(data.token);
  return data.token;
};

export const adminCheck = async (): Promise<boolean> => {
  if (!getAdminToken()) return false;
  try {
    await req({ action: 'me' });
    return true;
  } catch {
    return false;
  }
};

export const adminOverview = (): Promise<Overview> => req({ action: 'overview' });
export const adminUsers = (): Promise<{ users: AdminUser[] }> => req({ action: 'users' });
export const adminTitles = (): Promise<{ titles: AdminTitle[] }> => req({ action: 'titles' });
export const adminSaveTitle = (title: AdminTitle) => req({ action: 'save_title', title });
export const adminDeleteTitle = (id: number) => req({ action: 'delete_title', id });
export const adminSaveSettings = (settings: Record<string, unknown>) =>
  req({ action: 'save_settings', ...settings });

export const fetchPublic = async () => {
  const res = await fetch(ADMIN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'public' }),
  });
  if (!res.ok) return null;
  return res.json();
};
