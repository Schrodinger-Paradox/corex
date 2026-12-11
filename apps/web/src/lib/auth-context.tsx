import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api, setAccessToken } from './api.ts';
import type { Role } from '@corex/shared';

interface AuthUser {
  id:    string;
  name:  string;
  email: string;
  roles: Role[];
  mustChangePassword: boolean;
}

interface AuthContextValue {
  user:       AuthUser | null;
  isLoading:  boolean;
  login:      (loginId: string, password: string, totpCode?: string) => Promise<{ mustChangePassword: boolean }>;
  logout:     () => Promise<void>;
  hasRole:    (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,      setUser]      = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount: attempt silent refresh to restore session
  useEffect(() => {
    api.post<{ data: { accessToken: string } }>('/auth/refresh')
      .then(async r => {
        setAccessToken(r.data.data.accessToken);
        const me = await api.get<{ data: AuthUser }>('/auth/me');
        setUser(me.data.data);
      })
      .catch(() => { /* no session — that's fine */ })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (loginId: string, password: string, totpCode?: string) => {
    const r = await api.post<{ data: { accessToken: string; user: AuthUser } }>('/auth/login', {
      loginId, password, totpCode,
    });
    setAccessToken(r.data.data.accessToken);
    setUser(r.data.data.user);
    return { mustChangePassword: r.data.data.user.mustChangePassword };
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {});
    setAccessToken(null);
    setUser(null);
  }, []);

  const hasRole = useCallback((...roles: Role[]) => {
    return roles.some(r => user?.roles.includes(r));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
