import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  User, apiMe, apiLogin, apiRegister, apiTelegram, apiLogout, setToken,
} from '@/lib/api';

interface AuthState {
  user: User | null;
  loading: boolean;
  authOpen: boolean;
  openAuth: () => void;
  setAuthOpen: (v: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  loginTelegram: (data: Record<string, unknown>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    apiMe().then(setUser).finally(() => setLoading(false));
  }, []);

  const openAuth = useCallback(() => setAuthOpen(true), []);

  const login = useCallback(async (email: string, password: string) => {
    const { user, token } = await apiLogin(email, password);
    setToken(token);
    setUser(user);
  }, []);

  const register = useCallback(async (email: string, password: string, username: string) => {
    const { user, token } = await apiRegister(email, password, username);
    setToken(token);
    setUser(user);
  }, []);

  const loginTelegram = useCallback(async (data: Record<string, unknown>) => {
    const { user, token } = await apiTelegram(data);
    setToken(token);
    setUser(user);
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, authOpen, openAuth, setAuthOpen, login, register, loginTelegram, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
