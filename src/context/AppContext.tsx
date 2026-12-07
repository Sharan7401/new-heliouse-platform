import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthUser, DatabaseState } from '../types';
import { apiFetch, getToken, setToken } from '../lib/api';

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'success' | 'info' | 'warning';
}

export interface LiveTelemetry {
  shopsOnline: number;
  driversActive: number;
  ordersPreparing: number;
  outForDelivery: number;
  todaySales: number;
  tps: number;
  lastTick: string;
}

interface AppContextValue {
  user: AuthUser | null;
  db: DatabaseState | null;
  loading: boolean;
  language: 'EN' | 'AR';
  setLanguage: (lang: 'EN' | 'AR') => void;
  login: (email: string, password: string) => Promise<AuthUser>;
  enterDemo: (role?: 'super_admin' | 'seller') => Promise<AuthUser>;
  logout: () => void;
  refreshState: () => Promise<void>;
  setDbState: React.Dispatch<React.SetStateAction<DatabaseState | null>>;
  toasts: ToastItem[];
  addToast: (title: string, subtitle?: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  livePaused: boolean;
  toggleLivePaused: () => void;
  liveTelemetry: LiveTelemetry;
  liveDemoOpen: boolean;
  setLiveDemoOpen: (open: boolean) => void;
  liveDemoStep: number;
  startLiveDemo: () => void;
  resetDemo: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const BASE_TELEMETRY: LiveTelemetry = {
  shopsOnline: 18,
  driversActive: 12,
  ordersPreparing: 7,
  outForDelivery: 4,
  todaySales: 6840,
  tps: 14.2,
  lastTick: new Date().toLocaleTimeString('en-US', { hour12: false }),
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState<'EN' | 'AR'>('EN');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [livePaused, setLivePaused] = useState(false);
  const [liveTelemetry, setLiveTelemetry] = useState<LiveTelemetry>(BASE_TELEMETRY);
  const [liveDemoOpen, setLiveDemoOpen] = useState(false);
  const [liveDemoStep, setLiveDemoStep] = useState(0);

  const setLanguage = useCallback((lang: 'EN' | 'AR') => {
    setLanguageState(lang);
    document.documentElement.dir = lang === 'AR' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'AR' ? 'ar' : 'en';
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, subtitle?: string, tone: 'success' | 'info' | 'warning' = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, title, subtitle, tone }, ...prev].slice(0, 4));
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const refreshState = useCallback(async () => {
    const state = await apiFetch<DatabaseState>('/api/state');
    setDb(state);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const me = await apiFetch<{ user: AuthUser }>('/api/auth/me');
        setUser(me.user);
        await refreshState();
      } catch {
        setToken(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshState]);

  // Fast real-time telemetry stream (< 1s interval: 800ms) with Pause/Resume
  useEffect(() => {
    if (!user || livePaused) return;
    const timer = setInterval(() => {
      setLiveTelemetry((prev) => {
        const bump = Math.random() > 0.65 ? Math.floor(Math.random() * 45) + 15 : 0;
        const prepDelta = Math.random() > 0.85 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const delivDelta = Math.random() > 0.88 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        return {
          shopsOnline: 18,
          driversActive: Math.max(10, Math.min(16, prev.driversActive + (Math.random() > 0.9 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
          ordersPreparing: Math.max(4, Math.min(14, prev.ordersPreparing + prepDelta)),
          outForDelivery: Math.max(2, Math.min(11, prev.outForDelivery + delivDelta)),
          todaySales: prev.todaySales + bump,
          tps: Number((12.4 + Math.random() * 5.2).toFixed(1)),
          lastTick: new Date().toLocaleTimeString('en-US', { hour12: false }),
        };
      });
    }, 800);
    return () => clearInterval(timer);
  }, [user, livePaused]);

  // Live Demo Order Lifecycle simulation stepper
  useEffect(() => {
    if (!liveDemoOpen || livePaused) return;
    if (liveDemoStep >= 6) return;
    const stepMessages = [
      { title: 'New order received', sub: 'ORD-1251 · Ahmed Khan · QAR 195' },
      { title: 'Notification sent', sub: 'Seller notified · badge +1' },
      { title: 'Order accepted', sub: 'Al Rayyan Shop accepted' },
      { title: 'Preparing started', sub: '4 items · kitchen prep' },
      { title: 'Order marked ready', sub: 'Packed & ready for pickup' },
      { title: 'Driver assigned', sub: 'Rashid Al Mansoori · En route' },
    ];
    const t = setTimeout(() => {
      const next = liveDemoStep + 1;
      setLiveDemoStep(next);
      const msg = stepMessages[next - 1];
      if (msg) addToast(msg.title, msg.sub, 'success');
    }, 900);
    return () => clearTimeout(t);
  }, [liveDemoOpen, liveDemoStep, livePaused, addToast]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      setUser(res.user);
      await refreshState();
      return res.user;
    },
    [refreshState]
  );

  const enterDemo = useCallback(
    async (role: 'super_admin' | 'seller' = 'super_admin') => {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/demo', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setToken(res.token);
      setUser(res.user);
      await refreshState();
      return res.user;
    },
    [refreshState]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setDb(null);
  }, []);

  const toggleLivePaused = useCallback(() => {
    setLivePaused((p) => {
      const next = !p;
      addToast(next ? 'Live stream paused' : 'Live stream resumed', next ? 'Telemetry updates paused' : 'Streaming real-time updates (<1s)', 'info');
      return next;
    });
  }, [addToast]);

  const startLiveDemo = useCallback(() => {
    setLiveDemoStep(1);
    setLiveDemoOpen(true);
    setLivePaused(false);
    addToast('New order received', 'ORD-1251 · Ahmed Khan · QAR 195', 'success');
  }, [addToast]);

  const resetDemo = useCallback(async () => {
    const fresh = await apiFetch<DatabaseState>('/api/reset', { method: 'POST' });
    setDb(fresh);
    setLiveTelemetry({ ...BASE_TELEMETRY, lastTick: new Date().toLocaleTimeString('en-US', { hour12: false }) });
    setLiveDemoStep(0);
    setLiveDemoOpen(false);
    addToast('Demo Reset', 'All counters and records restored to baseline', 'info');
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        user,
        db,
        loading,
        language,
        setLanguage,
        login,
        enterDemo,
        logout,
        refreshState,
        setDbState: setDb,
        toasts,
        addToast,
        dismissToast,
        livePaused,
        toggleLivePaused,
        liveTelemetry,
        liveDemoOpen,
        setLiveDemoOpen,
        liveDemoStep,
        startLiveDemo,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
