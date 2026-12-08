'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

const NAV_LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/prompts', label: 'Prompts' },
  { href: '/tools', label: 'Free Tools' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/tutorials', label: 'Tutorials' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, theme, toggleTheme, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/images/logo.svg"
            alt="AI Video Mastery Logo"
            className="h-9 w-9 rounded-xl shadow-md"
          />
          <div>
            <span className="block text-sm font-extrabold tracking-tight text-[var(--text-primary)] sm:text-base">
              AI VIDEO MASTERY
            </span>
            <span className="hidden text-[11px] font-medium text-[var(--text-muted)] sm:block">
              Create Better. Create Smarter.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-violet-500/15 text-violet-300'
                    : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/download-app"
            className="avm-gradient-btn hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            Get Android App
          </Link>

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-white/5"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-blue-400" />
                Dashboard
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-300 hover:bg-violet-500/25"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-white/5"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-white/15"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[var(--bg-card)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/download-app"
              onClick={() => setMobileOpen(false)}
              className="avm-gradient-btn flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Download Android APK
            </Link>
            {user ? (
              <div className="flex gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2.5 text-center text-sm font-semibold"
                >
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-violet-500/20 py-2.5 text-center text-sm font-semibold text-violet-300"
                  >
                    Admin Panel
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2.5 text-center text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-white/10 py-2.5 text-center text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
