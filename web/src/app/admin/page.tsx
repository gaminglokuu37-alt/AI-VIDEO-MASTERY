'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Cpu,
  FileText,
  FolderOpen,
  Layers,
  Lock,
  MessageSquare,
  Package,
  Plus,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { ORDER_STATUSES } from '@/types/domain';
import type {
  AiProviderConfig,
  AppVersion,
  BlogPost,
  Category,
  DigitalProduct,
  FeaturePermission,
  MonetizationConfig,
  OrderStatus,
  PortfolioItem,
  PromptItem,
  ServiceItem,
  ServiceOrder,
  SupportTicket,
  TutorialItem,
  UploadedFileRecord,
  UserProfile,
} from '@/types/domain';

type AdminTab =
  | 'overview'
  | 'users'
  | 'prompts'
  | 'products'
  | 'categories'
  | 'services'
  | 'orders'
  | 'files'
  | 'portfolio'
  | 'tutorials'
  | 'blog'
  | 'support'
  | 'cms'
  | 'permissions'
  | 'versions'
  | 'ai_monetization';

interface OverviewResponse {
  stats: Record<string, number>;
  storageMode: 'supabase' | 'local';
  users: UserProfile[];
  prompts: PromptItem[];
  products: DigitalProduct[];
  categories: Category[];
  services: ServiceItem[];
  orders: ServiceOrder[];
  tickets: SupportTicket[];
  files: UploadedFileRecord[];
  portfolio: PortfolioItem[];
  tutorials: TutorialItem[];
  blogPosts: BlogPost[];
  permissions: FeaturePermission[];
  appVersions: AppVersion[];
  aiStatus: AiProviderConfig;
  monetization: { config: MonetizationConfig };
  cmsContent: {
    heroTitle: string;
    heroSubtitle: string;
    announcementBanner: string;
    appWelcomeBadge: string;
    appFeaturedBanner: string;
  };
}

export default function AdminDashboardPage() {
  const { user, loadingUser } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [newPrompt, setNewPrompt] = useState<{
    id?: string;
    title: string;
    categoryId: string;
    description: string;
    promptPreview: string;
    fullPrompt: string;
    aiModel: string;
    isPublished?: boolean;
    isAppOnly?: boolean;
  }>({
    title: '',
    categoryId: 'cat-veo',
    description: '',
    promptPreview: '',
    fullPrompt: '',
    aiModel: 'Google Flow / Veo',
    isPublished: true,
    isAppOnly: true,
  });
  const [serviceForm, setServiceForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    serviceGroup: 'video_ad' | 'creative';
    tagline: string;
    description: string;
    turnaroundDays: number;
    isPublished: boolean;
    isAppOnly: boolean;
  }>({
    title: '',
    slug: '',
    serviceGroup: 'creative',
    tagline: '',
    description: '',
    turnaroundDays: 3,
    isPublished: true,
    isAppOnly: true,
  });
  const [orderDrafts, setOrderDrafts] = useState<
    Record<
      string,
      {
        status: OrderStatus;
        adminNotes: string;
        quotedAmountCents: string;
        deliverableName: string;
        deliverableUrl: string;
      }
    >
  >({});
  const [newProduct, setNewProduct] = useState({ title: '', description: '', isFree: true });
  const [newCategory, setNewCategory] = useState({ name: '', slug: '', type: 'prompt' as const });
  const [newPortfolio, setNewPortfolio] = useState({ title: '', category: 'Product Advertisement Videos', description: '', metrics: '' });
  const [newTutorial, setNewTutorial] = useState({ title: '', category: 'Video Ads', summary: '', content: '' });
  const [newBlog, setNewBlog] = useState({ title: '', category: 'Creator Strategy', excerpt: '', content: '' });
  const [newVersion, setNewVersion] = useState({
    versionName: '1.0.1',
    versionCode: 2,
    apkUrl: '/api/apk/download',
    fileSize: '25.2 MB',
    releaseNotes: '',
  });

  const [aiForm, setAiForm] = useState<{
    provider: 'unconfigured' | 'gemini' | 'openai';
    model: string;
    openaiBaseUrl: string;
    apiKey: string;
  }>({
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    openaiBaseUrl: 'https://api.openai.com/v1',
    apiKey: '',
  });
  const [cmsForm, setCmsForm] = useState({
    heroTitle: '',
    heroSubtitle: '',
    announcementBanner: '',
    appWelcomeBadge: '',
    appFeaturedBanner: '',
  });

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const loadOverview = useCallback(async () => {
    const res = await fetch('/api/admin/overview', { cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as OverviewResponse;
      setData(json);
      setCmsForm(json.cmsContent);
      setAiForm((prev) => ({
        ...prev,
        provider: json.aiStatus.provider,
        model: json.aiStatus.model,
        openaiBaseUrl: json.aiStatus.openaiBaseUrl,
      }));
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void loadOverview();
  }, [isAdmin, loadOverview]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  if (loadingUser) {
    return <div className="py-16 text-center text-sm text-[var(--text-secondary)]">Checking admin session...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="avm-surface rounded-3xl p-8">
          <Lock className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="mt-3 text-2xl font-extrabold">Admin Access Required</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Normal customer accounts cannot access the Admin Dashboard. Sign in with an administrator account.
          </p>
          <Link href="/login" className="avm-gradient-btn mt-6 inline-block rounded-2xl px-6 py-3 text-sm font-bold">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="py-16 text-center text-sm text-[var(--text-secondary)]">Loading admin control center...</div>;
  }

  async function togglePermission(perm: FeaturePermission, field: 'webEnabled' | 'appEnabled') {
    const res = await fetch('/api/admin/permissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featureKey: perm.featureKey, [field]: !perm[field] }),
    });
    if (res.ok) {
      notify(`Updated ${perm.featureName}`);
      await loadOverview();
    }
  }

  async function updateOrder(
    orderId: string,
    payload: {
      status?: OrderStatus;
      adminNotes?: string;
      quotedAmountCents?: number | null;
      deliverableUrl?: string;
      deliverableName?: string;
    }
  ) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify(`Order updated${payload.status ? ` to ${payload.status}` : ''}`);
      await loadOverview();
    }
  }

  async function uploadOrderDeliverable(orderId: string, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('purpose', 'deliverable');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || 'Deliverable upload failed.');
      return;
    }
    const existing = orderDrafts[orderId] || {
      status: 'In Production' as OrderStatus,
      adminNotes: '',
      quotedAmountCents: '',
      deliverableName: '',
      deliverableUrl: '',
    };
    setOrderDrafts((prev) => ({
      ...prev,
      [orderId]: {
        ...existing,
        deliverableName: file.name,
        deliverableUrl: json.file.publicUrl,
      },
    }));
    notify('Deliverable uploaded — click Save Order to attach.');
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serviceForm),
    });
    if (res.ok) {
      setServiceForm({
        title: '',
        slug: '',
        serviceGroup: 'creative',
        tagline: '',
        description: '',
        turnaroundDays: 3,
        isPublished: true,
        isAppOnly: true,
      });
      notify('Service saved.');
      await loadOverview();
    }
  }

  async function deleteService(id: string) {
    const res = await fetch(`/api/services?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Service deleted.');
      await loadOverview();
    }
  }

  async function toggleUserActive(u: UserProfile) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
    });
    if (res.ok) {
      notify(`Updated user ${u.email}`);
      await loadOverview();
    }
  }

  async function createPrompt(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/prompts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPrompt),
    });
    if (res.ok) {
      setNewPrompt({ title: '', categoryId: 'cat-veo', description: '', promptPreview: '', fullPrompt: '', aiModel: 'Google Flow / Veo' });
      notify('Prompt published.');
      await loadOverview();
    }
  }

  async function deleteContent(type: string, id: string) {
    const res = await fetch(`/api/admin/content?type=${type}&id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Item removed.');
      await loadOverview();
    }
  }

  async function postAdminContent(type: string, payload: Record<string, unknown>, msg: string) {
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, payload }),
    });
    if (res.ok) {
      notify(msg);
      await loadOverview();
    }
  }

  async function saveSettings(body: Record<string, unknown>, msg: string) {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      notify(msg);
      await loadOverview();
    }
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'permissions', label: 'Feature Permissions', icon: Lock },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'prompts', label: 'Prompts', icon: Sparkles },
    { id: 'products', label: 'Products', icon: Layers },
    { id: 'categories', label: 'Categories', icon: FolderOpen },
    { id: 'services', label: 'Services', icon: Settings },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'support', label: 'Support', icon: MessageSquare },
    { id: 'files', label: 'Files', icon: FileText },
    { id: 'portfolio', label: 'Portfolio', icon: Layers },
    { id: 'tutorials', label: 'Tutorials', icon: FileText },
    { id: 'blog', label: 'Blog', icon: FileText },
    { id: 'cms', label: 'Web & App CMS', icon: Smartphone },
    { id: 'versions', label: 'App Versions', icon: Smartphone },
    { id: 'ai_monetization', label: 'AI & Monetization', icon: Cpu },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300">
            <Shield className="h-3.5 w-3.5" />
            Admin Control Center
          </span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">AI Video Mastery Management</h1>
        </div>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold">
          Database Mode: {data.storageMode === 'supabase' ? 'Supabase Cloud' : 'Local Persistent DB'}
        </span>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Nav */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'avm-gradient-btn'
                  : 'avm-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Overview */}
      {tab === 'overview' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Total Users', data.stats.totalUsers],
            ['Published Prompts', data.stats.totalPrompts],
            ['Services Active', data.stats.totalServices],
            ['Total Orders', data.stats.totalOrders],
            ['Pending Orders', data.stats.pendingOrders],
            ['Open Support Tickets', data.stats.openTickets],
            ['Uploaded Files', data.stats.uploadedFilesCount],
            ['AI Provider', data.aiStatus.apiKeyConfigured ? data.aiStatus.provider : 'Unconfigured'],
          ].map(([label, val]) => (
            <div key={String(label)} className="avm-surface rounded-3xl p-5">
              <p className="text-xs text-[var(--text-muted)]">{label}</p>
              <p className="mt-2 text-2xl font-extrabold">{val}</p>
            </div>
          ))}
        </div>
      )}

      {/* 2. Feature Permissions (Web vs Android App) */}
      {tab === 'permissions' && (
        <div className="mt-6 space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Control server-side access separately for Website visitors and verified Android App clients.
          </p>
          {data.permissions.map((perm) => (
            <div key={perm.id} className="avm-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div>
                <p className="text-sm font-bold">{perm.featureName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Key: <code>{perm.featureKey}</code> • {perm.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void togglePermission(perm, 'webEnabled')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    perm.webEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  Web: {perm.webEnabled ? 'Enabled' : 'Blocked'}
                </button>
                <button
                  type="button"
                  onClick={() => void togglePermission(perm, 'appEnabled')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    perm.appEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  Android App: {perm.appEnabled ? 'Enabled' : 'Blocked'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Orders */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {data.orders.map((ord) => {
            const draft = orderDrafts[ord.id] || {
              status: ord.status,
              adminNotes: ord.adminNotes || '',
              quotedAmountCents: ord.quotedAmountCents != null ? String(ord.quotedAmountCents) : '',
              deliverableName: '',
              deliverableUrl: '',
            };
            const setDraft = (patch: Partial<typeof draft>) =>
              setOrderDrafts((prev) => ({ ...prev, [ord.id]: { ...draft, ...patch } }));

            return (
              <div key={ord.id} className="avm-surface rounded-3xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-violet-400">{ord.orderNumber}</span>
                    <h3 className="font-bold">{ord.customerName} — {ord.businessName || ord.serviceTitle}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {ord.contactEmail} • {ord.contactPhone} • {ord.videoType} • {ord.preferredDuration} • {ord.preferredLanguage} • Source: {ord.sourcePlatform}
                    </p>
                  </div>
                  <select
                    value={draft.status}
                    onChange={(e) => setDraft({ status: e.target.value as OrderStatus })}
                    className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-bold"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{ord.productDescription}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="number"
                    placeholder="Quote (cents, e.g. 4900)"
                    value={draft.quotedAmountCents}
                    onChange={(e) => setDraft({ quotedAmountCents: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Admin Notes"
                    value={draft.adminNotes}
                    onChange={(e) => setDraft({ adminNotes: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Deliverable Name"
                    value={draft.deliverableName}
                    onChange={(e) => setDraft({ deliverableName: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Deliverable URL"
                    value={draft.deliverableUrl}
                    onChange={(e) => setDraft({ deliverableUrl: e.target.value })}
                    className="rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="cursor-pointer rounded-xl border border-dashed border-[var(--border-strong)] px-3 py-2 text-xs font-semibold hover:bg-white/5">
                    Upload Deliverable File
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadOrderDeliverable(ord.id, f);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      void updateOrder(ord.id, {
                        status: draft.status,
                        adminNotes: draft.adminNotes,
                        quotedAmountCents: draft.quotedAmountCents ? Number(draft.quotedAmountCents) : null,
                        ...(draft.deliverableUrl && draft.deliverableName
                          ? { deliverableUrl: draft.deliverableUrl, deliverableName: draft.deliverableName }
                          : {}),
                      })
                    }
                    className="avm-gradient-btn rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    Save Order
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Prompts */}
      {tab === 'prompts' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form onSubmit={createPrompt} className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-bold">
                <Plus className="h-4 w-4" /> {newPrompt.id ? 'Edit Prompt' : 'Add Prompt'}
              </h3>
              {newPrompt.id && (
                <button
                  type="button"
                  onClick={() =>
                    setNewPrompt({
                      title: '',
                      categoryId: 'cat-veo',
                      description: '',
                      promptPreview: '',
                      fullPrompt: '',
                      aiModel: 'Google Flow / Veo',
                      isPublished: true,
                      isAppOnly: true,
                    })
                  }
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
              )}
            </div>
            <input required placeholder="Prompt Title" value={newPrompt.title} onChange={(e) => setNewPrompt({ ...newPrompt, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <select value={newPrompt.categoryId} onChange={(e) => setNewPrompt({ ...newPrompt, categoryId: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs">
              {data.categories.filter((c) => c.type === 'prompt').map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input required placeholder="Short Description" value={newPrompt.description} onChange={(e) => setNewPrompt({ ...newPrompt, description: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={2} placeholder="Prompt Preview (visible on Web)" value={newPrompt.promptPreview} onChange={(e) => setNewPrompt({ ...newPrompt, promptPreview: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Full Prompt Content (unlocked in App)" value={newPrompt.fullPrompt} onChange={(e) => setNewPrompt({ ...newPrompt, fullPrompt: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">
              {newPrompt.id ? 'Update Prompt' : 'Publish Prompt'}
            </button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.prompts.map((p) => (
              <div key={p.id} className="avm-surface flex items-center justify-between gap-3 rounded-2xl p-4">
                <div>
                  <p className="text-sm font-bold">{p.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{p.categoryName} • Copies: {p.copyCount}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setNewPrompt({
                        id: p.id,
                        title: p.title,
                        categoryId: p.categoryId,
                        description: p.description,
                        promptPreview: p.promptPreview,
                        fullPrompt: p.fullPrompt,
                        aiModel: p.aiModel,
                        isPublished: p.isPublished,
                        isAppOnly: p.isAppOnly,
                      })
                    }
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-white/5"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => void deleteContent('prompt', p.id)} className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Products */}
      {tab === 'products' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent('product', newProduct, 'Product created.');
              setNewProduct({ title: '', description: '', isFree: true });
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5"
          >
            <h3 className="font-bold">Add Digital Product</h3>
            <input required placeholder="Product Title" value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Add Product</button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.products.map((p) => (
              <div key={p.id} className="avm-surface flex items-center justify-between rounded-2xl p-4">
                <div>
                  <p className="font-bold">{p.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{p.isFree ? 'Free Launch' : `$${p.priceCents / 100}`}</p>
                </div>
                <button type="button" onClick={() => void deleteContent('product', p.id)} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Categories */}
      {tab === 'categories' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent('category', { ...newCategory, description: '', icon: 'sparkles', sortOrder: data.categories.length + 1, isActive: true }, 'Category saved.');
              setNewCategory({ name: '', slug: '', type: 'prompt' });
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-4"
          >
            <h3 className="font-bold">Add Category</h3>
            <input required placeholder="Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="slug-name" value={newCategory.slug} onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Add Category</button>
          </form>
          <div className="space-y-2 lg:col-span-8">
            {data.categories.map((c) => (
              <div key={c.id} className="avm-surface flex items-center justify-between rounded-2xl p-3.5 text-xs">
                <span className="font-bold">{c.name} ({c.type})</span>
                <button type="button" onClick={() => void deleteContent('category', c.id)} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Services */}
      {tab === 'services' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form onSubmit={saveService} className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{serviceForm.id ? 'Edit Service' : 'Add Service'}</h3>
              {serviceForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setServiceForm({
                      title: '',
                      slug: '',
                      serviceGroup: 'creative',
                      tagline: '',
                      description: '',
                      turnaroundDays: 3,
                      isPublished: true,
                      isAppOnly: true,
                    })
                  }
                  className="text-xs text-[var(--text-muted)]"
                >
                  Cancel
                </button>
              )}
            </div>
            <input required placeholder="Service Title" value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="slug-name" value={serviceForm.slug} onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <select value={serviceForm.serviceGroup} onChange={(e) => setServiceForm({ ...serviceForm, serviceGroup: e.target.value as 'video_ad' | 'creative' })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs">
              <option value="video_ad">Video Ad</option>
              <option value="creative">Creative Service</option>
            </select>
            <input placeholder="Tagline" value={serviceForm.tagline} onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Description" value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input type="number" min={1} placeholder="Turnaround Days" value={serviceForm.turnaroundDays} onChange={(e) => setServiceForm({ ...serviceForm, turnaroundDays: Number(e.target.value) })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">
              {serviceForm.id ? 'Update Service' : 'Save Service'}
            </button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.services.map((s) => (
              <div key={s.id} className="avm-surface flex items-center justify-between gap-3 rounded-2xl p-4">
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">Group: {s.serviceGroup} • Turnaround: {s.turnaroundDays}d</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setServiceForm({
                        id: s.id,
                        title: s.title,
                        slug: s.slug,
                        serviceGroup: s.serviceGroup,
                        tagline: s.tagline,
                        description: s.description,
                        turnaroundDays: s.turnaroundDays,
                        isPublished: s.isPublished,
                        isAppOnly: s.isAppOnly,
                      })
                    }
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-white/5"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => void deleteService(s.id)} className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Users */}
      {tab === 'users' && (
        <div className="mt-6 space-y-2">
          {data.users.map((u) => (
            <div key={u.id} className="avm-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs">
              <div>
                <p className="text-sm font-bold">{u.fullName}</p>
                <p className="text-[var(--text-muted)]">{u.email} • Role: {u.role}</p>
              </div>
              {u.id !== user.id && (
                <button
                  type="button"
                  onClick={() => void toggleUserActive(u)}
                  className={`rounded-xl px-3 py-1.5 font-bold ${u.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}
                >
                  {u.isActive ? 'Active' : 'Suspended'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 9. Support Tickets */}
      {tab === 'support' && (
        <div className="mt-6 space-y-3">
          {data.tickets.length === 0 ? (
            <div className="avm-surface rounded-3xl p-8 text-center text-xs text-[var(--text-secondary)]">No support tickets yet.</div>
          ) : (
            data.tickets.map((t) => (
              <div key={t.id} className="avm-surface rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-400">{t.ticketNumber} • {t.email}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch('/api/support', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: t.id, status: 'Resolved', adminReply: 'Reviewed by AI Video Mastery Studio.' }),
                      });
                      notify('Ticket marked Resolved.');
                      await loadOverview();
                    }}
                    className="rounded-xl bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300"
                  >
                    {t.status} (Resolve)
                  </button>
                </div>
                <p className="mt-1 font-bold">{t.subject}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 10. Files */}
      {tab === 'files' && (
        <div className="mt-6 space-y-2">
          {data.files.length === 0 ? (
            <div className="avm-surface rounded-3xl p-8 text-center text-xs text-[var(--text-secondary)]">No user files uploaded yet.</div>
          ) : (
            data.files.map((f) => (
              <div key={f.id} className="avm-surface flex items-center justify-between rounded-2xl p-4 text-xs">
                <span>{f.fileName} ({Math.round(f.sizeBytes / 1024)} KB)</span>
                <a href={f.publicUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Open File</a>
              </div>
            ))
          )}
        </div>
      )}

      {/* 11. Portfolio */}
      {tab === 'portfolio' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent('portfolio', newPortfolio, 'Portfolio item added.');
              setNewPortfolio({ title: '', category: 'Product Advertisement Videos', description: '', metrics: '' });
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5"
          >
            <h3 className="font-bold">Add Portfolio Item</h3>
            <input required placeholder="Title" value={newPortfolio.title} onChange={(e) => setNewPortfolio({ ...newPortfolio, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="Category" value={newPortfolio.category} onChange={(e) => setNewPortfolio({ ...newPortfolio, category: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input placeholder="Metrics (e.g. 4.1x ROAS)" value={newPortfolio.metrics} onChange={(e) => setNewPortfolio({ ...newPortfolio, metrics: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Description" value={newPortfolio.description} onChange={(e) => setNewPortfolio({ ...newPortfolio, description: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Publish Portfolio Item</button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.portfolio.map((p) => (
              <div key={p.id} className="avm-surface flex items-center justify-between rounded-2xl p-4 text-xs">
                <span className="font-bold">{p.title}</span>
                <button type="button" onClick={() => void deleteContent('portfolio', p.id)} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12. Tutorials */}
      {tab === 'tutorials' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent('tutorial', newTutorial, 'Tutorial published.');
              setNewTutorial({ title: '', category: 'Video Ads', summary: '', content: '' });
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5"
          >
            <h3 className="font-bold">Add Tutorial</h3>
            <input required placeholder="Tutorial Title" value={newTutorial.title} onChange={(e) => setNewTutorial({ ...newTutorial, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="Summary" value={newTutorial.summary} onChange={(e) => setNewTutorial({ ...newTutorial, summary: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Content" value={newTutorial.content} onChange={(e) => setNewTutorial({ ...newTutorial, content: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Publish Tutorial</button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.tutorials.map((t) => (
              <div key={t.id} className="avm-surface rounded-2xl p-4 text-xs font-bold">{t.title}</div>
            ))}
          </div>
        </div>
      )}

      {/* 13. Blog */}
      {tab === 'blog' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent('blog', newBlog, 'Blog post published.');
              setNewBlog({ title: '', category: 'Creator Strategy', excerpt: '', content: '' });
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5"
          >
            <h3 className="font-bold">Add Blog Article</h3>
            <input required placeholder="Title" value={newBlog.title} onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="Excerpt" value={newBlog.excerpt} onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={3} placeholder="Article Body" value={newBlog.content} onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Publish Article</button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.blogPosts.map((b) => (
              <div key={b.id} className="avm-surface rounded-2xl p-4 text-xs font-bold">{b.title}</div>
            ))}
          </div>
        </div>
      )}

      {/* 14. Web & App CMS Content */}
      {tab === 'cms' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveSettings({ cmsContent: cmsForm }, 'Website & App content updated.');
          }}
          className="avm-surface mt-6 max-w-2xl space-y-4 rounded-3xl p-6"
        >
          <h3 className="font-bold">Website &amp; App Content Management</h3>
          <div>
            <label className="mb-1 block text-xs font-semibold">Website Hero Title</label>
            <input value={cmsForm.heroTitle} onChange={(e) => setCmsForm({ ...cmsForm, heroTitle: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Website Hero Subtitle</label>
            <textarea rows={2} value={cmsForm.heroSubtitle} onChange={(e) => setCmsForm({ ...cmsForm, heroSubtitle: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Launch Announcement Banner</label>
            <input value={cmsForm.announcementBanner} onChange={(e) => setCmsForm({ ...cmsForm, announcementBanner: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Android App Home Welcome Badge</label>
            <input value={cmsForm.appWelcomeBadge} onChange={(e) => setCmsForm({ ...cmsForm, appWelcomeBadge: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="avm-gradient-btn rounded-2xl px-6 py-3 text-sm font-bold">Save CMS Content</button>
        </form>
      )}

      {/* 15. App Versions */}
      {tab === 'versions' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void postAdminContent(
                'app_version',
                { ...newVersion, sha256: 'release-signed', minSupportedCode: 1, isMandatory: false, isActive: true },
                'New Android App version published.'
              );
            }}
            className="avm-surface space-y-3 rounded-3xl p-5 lg:col-span-5"
          >
            <h3 className="font-bold">Publish APK Release Version</h3>
            <input required placeholder="Version Name (e.g. 1.0.1)" value={newVersion.versionName} onChange={(e) => setNewVersion({ ...newVersion, versionName: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required type="number" placeholder="Version Code" value={newVersion.versionCode} onChange={(e) => setNewVersion({ ...newVersion, versionCode: Number(e.target.value) })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <input required placeholder="APK URL" value={newVersion.apkUrl} onChange={(e) => setNewVersion({ ...newVersion, apkUrl: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <textarea required rows={2} placeholder="Release Notes" value={newVersion.releaseNotes} onChange={(e) => setNewVersion({ ...newVersion, releaseNotes: e.target.value })} className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-xs" />
            <button type="submit" className="avm-gradient-btn w-full rounded-xl py-2.5 text-xs font-bold">Publish Version</button>
          </form>
          <div className="space-y-2 lg:col-span-7">
            {data.appVersions.map((v) => (
              <div key={v.id} className="avm-surface rounded-2xl p-4 text-xs">
                <p className="font-bold">v{v.versionName} (Build {v.versionCode}) • {v.fileSize}</p>
                <p className="mt-1 text-[var(--text-secondary)]">{v.releaseNotes}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 16. AI Provider & Future Monetization */}
      {tab === 'ai_monetization' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveSettings({ aiProvider: aiForm }, 'AI API configuration saved on server.');
            }}
            className="avm-surface space-y-4 rounded-3xl p-6"
          >
            <h3 className="font-bold">AI Creator Tools API Configuration</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Keys are stored server-side and never exposed to browsers. Leave unconfigured to show clear setup state.
            </p>
            <select
              value={aiForm.provider}
              onChange={(e) => setAiForm({ ...aiForm, provider: e.target.value as 'unconfigured' | 'gemini' | 'openai' })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-sm"
            >
              <option value="unconfigured">Unconfigured</option>
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI-Compatible API</option>
            </select>
            <input
              placeholder="Model (e.g. gemini-2.5-flash or gpt-4o-mini)"
              value={aiForm.model}
              onChange={(e) => setAiForm({ ...aiForm, model: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm"
            />
            <input
              type="password"
              placeholder={data.aiStatus.apiKeyConfigured ? `Configured (••••${data.aiStatus.apiKeyLast4 || ''})` : 'Paste API key...'}
              value={aiForm.apiKey}
              onChange={(e) => setAiForm({ ...aiForm, apiKey: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-sm"
            />
            <button type="submit" className="avm-gradient-btn rounded-2xl px-5 py-2.5 text-xs font-bold">
              Save AI Configuration
            </button>
          </form>

          <div className="avm-surface space-y-4 rounded-3xl p-6">
            <h3 className="font-bold">Future Monetization Architecture (Disabled at Launch)</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Subscriptions and one-time payments are disabled for free launch. Toggle these flags anytime in the future when ready to monetize.
            </p>
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-4 text-xs">
              <span>Monthly &amp; Yearly Subscriptions</span>
              <button
                type="button"
                onClick={() =>
                  void saveSettings(
                    { monetization: { subscriptionsEnabled: !data.monetization.config.subscriptionsEnabled } },
                    'Updated subscription flag.'
                  )
                }
                className={`rounded-xl px-3 py-1.5 font-bold ${
                  data.monetization.config.subscriptionsEnabled
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-white/10 text-[var(--text-muted)]'
                }`}
              >
                {data.monetization.config.subscriptionsEnabled ? 'Active' : 'Off (Free Launch)'}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-4 text-xs">
              <span>Digital Product One-Time Payments</span>
              <button
                type="button"
                onClick={() =>
                  void saveSettings(
                    { monetization: { oneTimePaymentsEnabled: !data.monetization.config.oneTimePaymentsEnabled } },
                    'Updated one-time payment flag.'
                  )
                }
                className={`rounded-xl px-3 py-1.5 font-bold ${
                  data.monetization.config.oneTimePaymentsEnabled
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-white/10 text-[var(--text-muted)]'
                }`}
              >
                {data.monetization.config.oneTimePaymentsEnabled ? 'Active' : 'Off (Free Launch)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
