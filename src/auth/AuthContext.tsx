import { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { accountEmail, initialPassword, supabase } from './supabase';

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    }).finally(() => { if (active) setReady(true); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session, ready,
    signIn: async (username, password) => {
      if (!supabase) throw new Error('Chưa cấu hình Supabase.');
      const name = username.trim().toLowerCase();
      const isEmail = name.includes('@');
      if (isEmail ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name) : !/^[a-z0-9]+$/.test(name)) {
        throw new Error('Tên đăng nhập hoặc email chưa hợp lệ.');
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: isEmail ? name : accountEmail(name),
        password: /^\d{4}$/.test(password) ? initialPassword(password) : password,
      });
      if (error) throw new Error('Tên đăng nhập hoặc mật khẩu không đúng.');
    },
    signOut: async () => { if (supabase) { const { error } = await supabase.auth.signOut(); if (error) throw error; } },
  }), [session, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is missing');
  return context;
}

export function useOptionalAuth() {
  return useContext(AuthContext);
}
