'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { assetPath } from '@/lib/assets';
import { apiUrl } from '@/lib/api-url';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
        return;
      }
      await refreshUser();
      router.push('/dashboard');
    } catch {
      setError('Network error creating account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="avm-surface rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <img src={assetPath('/images/logo.svg')} alt="AI Video Mastery" className="mx-auto h-12 w-12 rounded-2xl" />
          <h1 className="mt-4 text-2xl font-extrabold">Create Creator Account</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            100% Free Launch Access — Sign in on both Web &amp; Android App.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Kasun Perera"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@brand.com"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+94 77..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Business</label>
              <input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Studio / Brand"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Password (min 8 chars) *</label>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>

          {error && <div className="rounded-xl bg-rose-500/15 p-3 text-xs text-rose-300">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="avm-gradient-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating Account...' : 'Register Free'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--text-secondary)]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-violet-400 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
