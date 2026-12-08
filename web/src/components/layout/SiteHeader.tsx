'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Briefcase,
  Download,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { assetPath } from '@/lib/assets';

const RAIL_LINKS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/tools', label: 'AI Studio', icon: Wand2 },
  { href: '/prompts', label: 'Prompts', icon: Sparkles },
  { href: '/services', label: 'Services', icon: Briefcase },
  { href: '/portfolio', label: 'Portfolio', icon: FolderKanban },
  { href: '/tutorials', label: 'Tutorials', icon: BookOpen },
  { href: '/download-app', label: 'Android App', icon: Download },
  { href: '/contact', label: 'Support', icon: MessageSquare },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, theme, toggleTheme, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <>
      {/* Desktop: Slim Left Icon-Rail Sidebar that expands smoothly on hover */}
      <aside
        aria-label="Primary Navigation"
        className="group/rail fixed inset-y-0 left-0 z-40 hidden w-16 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 py-4 backdrop-blur-xl transition-all duration-200 hover:w-56 lg:flex"
      >
        <div className="flex flex-col gap-1 px-2.5">
          <Link
            href="/"
            className="mb-4 flex h-11 items-center gap-3 overflow-hidden rounded-2xl px-2 transition hover:bg-[var(--bg-card)]"
          >
            <img
              src={assetPath('/images/logo.svg')}
              alt="AI Video Mastery"
              className="h-7 w-7 shrink-0 rounded-lg"
            />
            <span className="whitespace-nowrap text-xs font-bold tracking-tight opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
              AI VIDEO MASTERY
            </span>
          </Link>

          {RAIL_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap text-xs opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-1 px-2.5">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
                  Dashboard
                </span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-xs font-medium text-violet-400 hover:bg-[var(--bg-card)]"
                >
                  <Shield className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
                    Admin
                  </span>
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-rose-400"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
                  Sign Out
                </span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
                Sign In
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-10 items-center gap-3 overflow-hidden rounded-xl px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <img src={assetPath('/images/logo.svg')} alt="AI Video Mastery" className="h-8 w-8 rounded-lg" />
          <span className="text-sm font-bold tracking-tight">AI VIDEO MASTERY</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-x-0 top-[57px] z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {RAIL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs font-medium"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2.5 text-center text-xs font-semibold"
                >
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl border border-violet-500/40 py-2.5 text-center text-xs font-semibold text-violet-400"
                  >
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2.5 text-center text-xs font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="avm-gradient-btn flex-1 rounded-xl py-2.5 text-center text-xs font-semibold"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
