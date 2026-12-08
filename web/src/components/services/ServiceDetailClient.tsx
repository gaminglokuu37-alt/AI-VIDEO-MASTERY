'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Lock, Send, UploadCloud } from 'lucide-react';
import type { ServiceItem } from '@/types/domain';
import { VIDEO_AD_TYPES } from '@/lib/constants';
import { useApp } from '@/components/providers/AppProvider';
import { assetPath } from '@/lib/assets';

export function ServiceDetailClient({ service }: { service: ServiceItem }) {
  const { user, openAppInvite, permissions } = useApp();
  const featureKey =
    service.serviceGroup === 'video_ad' ? 'video_ad_order_studio' : 'creative_service_orders';
  const perm = permissions.find((p) => p.featureKey === featureKey);
  const webOrderingEnabled = perm ? perm.webEnabled : false;

  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    businessName: user?.companyName || '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    productDescription: '',
    videoType: service.serviceGroup === 'video_ad' ? VIDEO_AD_TYPES[0] : service.title,
    preferredDuration: '30 seconds',
    preferredLanguage: 'English',
    videoStyle: 'Dark Moody Cinematic',
    additionalInstructions: '',
  });
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [referenceFiles, setReferenceFiles] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleFileUpload(file: File, purpose: 'logo' | 'reference') {
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('purpose', purpose);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Upload failed. Sign in first.' });
        return;
      }
      if (purpose === 'logo') {
        setLogoUrl(data.file.publicUrl);
      } else {
        setReferenceFiles((prev) => [...prev, data.file.publicUrl]);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error uploading file.' });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: service.id,
          serviceTitle: service.title,
          ...form,
          logoUrl,
          referenceFiles,
        }),
      });
      const data = await res.json();
      if (res.status === 403 && data.code === 'APP_ONLY_FEATURE') {
        openAppInvite(service.title, data.error);
        return;
      }
      if (res.status === 401) {
        setFeedback({ type: 'error', text: 'Please sign in first to submit an order.' });
        return;
      }
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not submit order.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Order ${data.order.orderNumber} submitted! Track status updates in your Dashboard.`,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Network error submitting order.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Link href="/services" className="text-xs font-semibold text-blue-400 hover:underline">
        ← Back to All Services
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Service Info */}
        <div className="lg:col-span-5">
          <div className="avm-surface rounded-3xl p-6">
            <img
              src={assetPath(service.coverImage)}
              alt={service.title}
              className="h-48 w-full rounded-2xl object-cover"
            />
            <div className="mt-5 flex items-center justify-between text-xs">
              <span className="rounded-full bg-violet-500/15 px-3 py-1 font-semibold text-violet-300">
                {service.serviceGroup === 'video_ad' ? 'Business Video Ads' : 'Creative Service'}
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" />
                ~{service.turnaroundDays} days
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold">{service.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {service.description}
            </p>

            <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Included Deliverables
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {!webOrderingEnabled && (
              <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 text-xs text-violet-200">
                <div className="flex items-center gap-2 font-bold">
                  <Lock className="h-4 w-4" />
                  Android App Protected Ordering
                </div>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  Submitting full custom orders from the Website is gated by server-side permissions. Submitting this form will invite you to complete your order inside our official Android App (or Admins can enable web ordering in Feature Permissions).
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="avm-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-extrabold">Custom Order &amp; Production Brief</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Complete all brief specifications below. Free quotation &amp; milestone tracking included.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Customer Name *</label>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Business / Brand Name</label>
                <input
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g. Velvet Roast Cafe"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Contact Email *</label>
                <input
                  required
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  placeholder="senuradigital@gmail.com"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Phone / WhatsApp *</label>
                <input
                  required
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="0712480526"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              {service.serviceGroup === 'video_ad' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Video Type</label>
                  <select
                    value={form.videoType}
                    onChange={(e) => setForm({ ...form, videoType: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none"
                  >
                    {VIDEO_AD_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold">Preferred Duration</label>
                <select
                  value={form.preferredDuration}
                  onChange={(e) => setForm({ ...form, preferredDuration: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option>15 seconds (Reels / Shorts)</option>
                  <option>30 seconds (Standard Commercial)</option>
                  <option>45–60 seconds (Explainer / YouTube)</option>
                  <option>Custom Length</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">Preferred Language</label>
                <input
                  value={form.preferredLanguage}
                  onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                  placeholder="English / Sinhala / Tamil"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">Visual / Video Style</label>
                <input
                  value={form.videoStyle}
                  onChange={(e) => setForm({ ...form, videoStyle: e.target.value })}
                  placeholder="Cinematic, Minimalist, High-Energy"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold">Product or Service Description *</label>
              <textarea
                required
                rows={3}
                value={form.productDescription}
                onChange={(e) => setForm({ ...form, productDescription: e.target.value })}
                placeholder="Describe your product, target audience, key selling points, and call-to-action..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-[var(--border-strong)] p-3 text-xs text-[var(--text-secondary)] hover:bg-white/5">
                <UploadCloud className="h-4 w-4 text-violet-400" />
                <span>{logoUrl ? 'Logo Uploaded ✓' : uploading ? 'Uploading...' : 'Upload Brand Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFileUpload(f, 'logo');
                  }}
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-[var(--border-strong)] p-3 text-xs text-[var(--text-secondary)] hover:bg-white/5">
                <UploadCloud className="h-4 w-4 text-blue-400" />
                <span>
                  {referenceFiles.length > 0
                    ? `${referenceFiles.length} Reference(s) Uploaded`
                    : 'Upload Reference Images'}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf,video/mp4"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFileUpload(f, 'reference');
                  }}
                />
              </label>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold">Additional Instructions</label>
              <textarea
                rows={2}
                value={form.additionalInstructions}
                onChange={(e) => setForm({ ...form, additionalInstructions: e.target.value })}
                placeholder="Aspect ratios, voice-over gender, music mood, deadline notes..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>

            {feedback && (
              <div
                className={`mt-4 rounded-2xl p-3.5 text-xs font-medium ${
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
              className="avm-gradient-btn mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting Order...' : 'Submit Service Order'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
