'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, ShieldCheck, Smartphone, Sparkles, X } from 'lucide-react';
import type { FeaturePermission, ThemePreference, UserProfile } from '@/types/domain';
import { apiUrl } from '@/lib/api-url';

interface AppContextValue {
  user: UserProfile | null;
  loadingUser: boolean;
  theme: ThemePreference;
  permissions: FeaturePermission[];
  toggleTheme: () => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  openAppInvite: (featureTitle: string, reason?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [theme, setTheme] = useState<ThemePreference>('dark');
  const [permissions, setPermissions] = useState<FeaturePermission[]>([]);
  const [inviteModal, setInviteModal] = useState<{ title: string; reason: string } | null>(null);

  const applyTheme = useCallback((next: ThemePreference) => {
    setTheme(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('light', next === 'light');
      localStorage.setItem('avm-theme', next);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/auth/me'), { cache: 'no-store', credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as {
          user: UserProfile | null;
          permissions?: FeaturePermission[];
        };
        setUser(data.user);
        if (data.permissions) setPermissions(data.permissions);
        if (data.user?.themePreference) {
          applyTheme(data.user.themePreference);
        }
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingUser(false);
    }
  }, [applyTheme]);

  useEffect(() => {
    const saved = (typeof window !== 'undefined' && localStorage.getItem('avm-theme')) as ThemePreference | null;
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    }
    void refreshUser();
  }, [applyTheme, refreshUser]);

  const toggleTheme = useCallback(() => {
    const next: ThemePreference = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    if (user) {
      void fetch(apiUrl('/api/auth/me'), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ themePreference: next }),
      });
    }
  }, [applyTheme, theme, user]);

  const logout = useCallback(async () => {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' });
    setUser(null);
  }, []);

  const openAppInvite = useCallback((featureTitle: string, reason?: string) => {
    setInviteModal({
      title: featureTitle,
      reason:
        reason ||
        'Full creative tools, complete prompt unlocks, business video ad ordering, and project deliverables are unlocked inside the AI Video Mastery Android App — 100% free at launch.',
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        theme,
        permissions,
        toggleTheme,
        refreshUser,
        logout,
        openAppInvite,
      }}
    >
      {children}

      {inviteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-invite-title"
        >
          <div className="avm-surface-elevated relative w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setInviteModal(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-2 text-[var(--text-secondary)] hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
              <Smartphone className="h-3.5 w-3.5" />
              Android App Exclusive Feature
            </div>

            <h3 id="app-invite-title" className="text-xl font-bold text-[var(--text-primary)]">
              {inviteModal.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {inviteModal.reason}
            </p>

            <div className="mt-4 space-y-2 rounded-2xl bg-black/25 p-4 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-400" />
                <span>All 11 AI Creator Tools & Full Prompt Library unlocked free</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                <span>Same account syncs seamlessly between Web and Android App</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/download-app"
                onClick={() => setInviteModal(null)}
                className="avm-gradient-btn flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Download Android APK
              </Link>
              <button
                type="button"
                onClick={() => setInviteModal(null)}
                className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-white/5"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
