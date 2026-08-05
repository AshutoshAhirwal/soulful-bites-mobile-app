import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as api from './api';
import type { SessionUser } from './api';

type AuthState = {
  user: SessionUser | null;
  booting: boolean; // true while we're checking for a stored session on cold start
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; password: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    (async () => {
      const stored = await api.hydrateTokensFromStore();
      if (stored) {
        try {
          const sessionUser = await api.fetchSession();
          setUser(sessionUser);
        } catch {
          setUser(null);
        }
      }
      setBooting(false);
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const sessionUser = await api.login(email, password);
    setUser(sessionUser);
  }, []);

  const register = useCallback(async (input: { name: string; email: string; password: string; phone?: string }) => {
    const sessionUser = await api.register(input);
    setUser(sessionUser);
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, booting, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth() must be used inside <AuthProvider>');
  return ctx;
}
