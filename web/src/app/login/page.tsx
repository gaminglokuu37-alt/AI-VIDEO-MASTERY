'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { assetPath } from '@/lib/assets';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.');
        return;
      }
      await refreshUser();
      if (data.user?.role === 'admin' || data.user?.role === 'super_admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Network error signing in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="avm-surface rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <img src={assetPath('/images/logo.svg')} alt="AI Video Mastery" className="mx-auto h-12 w-12 rounded-2xl" />
          <h1 className="mt-4 text-2xl font-extrabold">Sign In</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Use one unified account for both Website and Android App.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>

          {error && <div className="rounded-xl bg-rose-500/15 p-3 text-xs text-rose-300">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="avm-gradient-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-3.5 text-[11px] text-[var(--text-muted)]">
          <p className="font-semibold text-[var(--text-secondary)]">Demo Accounts (Local Dev):</p>
          <p className="mt-1">Customer: creator@aivideomastery.com / Creator@12345</p>
          <p>Admin: admin@aivideomastery.com / Admin@12345</p>
        </div>

        <p className="mt-5 text-center text-xs text-[var(--text-secondary)]">
          New to AI Video Mastery?{' '}
          <Link href="/register" className="font-semibold text-violet-400 hover:underline">
            Create Free Account
          </Link>
        </p>
      </div>
    </div>
  );
}
