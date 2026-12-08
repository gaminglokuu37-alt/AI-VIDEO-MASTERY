'use client';

import React, { useState } from 'react';
import { Mail, MessageCircle, MessageSquare, Send } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function ContactPage() {
  const { user } = useApp();
  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    category: 'general',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        window.location.href = `mailto:senuradigital@gmail.com?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`;
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send message.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Support Ticket ${data.ticket.ticketNumber} created! Our team will respond shortly.`,
      });
      setForm({ ...form, subject: '', message: '' });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to reach server. Reach us directly on WhatsApp (0712480526) or senuradigital@gmail.com.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="avm-surface rounded-3xl p-6 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
          <MessageSquare className="h-3.5 w-3.5" />
          Contact &amp; Support — Senura Milshan
        </div>
        <h1 className="mt-3 text-3xl font-extrabold">Contact AI Video Mastery</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Have questions about business video ad campaigns, custom creative services, or the Android app? Message us directly or submit a support ticket.
        </p>

        {/* Direct Contact Cards */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <a
            href="https://wa.me/94712480526"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-4 transition hover:border-[var(--border-strong)]"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            <p className="mt-2 text-xs text-[var(--text-muted)]">Business WhatsApp</p>
            <p className="mt-0.5 text-sm font-bold">0712480526</p>
          </a>
          <a
            href="https://wa.me/94789991752"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-4 transition hover:border-[var(--border-strong)]"
          >
            <MessageCircle className="h-4 w-4 text-blue-400" />
            <p className="mt-2 text-xs text-[var(--text-muted)]">Private WhatsApp</p>
            <p className="mt-0.5 text-sm font-bold">0789991752</p>
          </a>
          <a
            href="mailto:senuradigital@gmail.com"
            className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-4 transition hover:border-[var(--border-strong)]"
          >
            <Mail className="h-4 w-4 text-violet-400" />
            <p className="mt-2 text-xs text-[var(--text-muted)]">Business Email</p>
            <p className="mt-0.5 truncate text-sm font-bold">senuradigital@gmail.com</p>
          </a>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Email Address *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="senuradigital@gmail.com"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Topic</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none"
              >
                <option value="general">General Inquiry</option>
                <option value="video_ad">Business Video Ad Inquiry</option>
                <option value="android_app">Android APK Support</option>
                <option value="account">Account &amp; Orders</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Subject *</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="How can we help?"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Message *</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-2xl p-3.5 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Support Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
