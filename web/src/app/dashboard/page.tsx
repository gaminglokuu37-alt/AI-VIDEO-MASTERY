'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  Download,
  FolderKanban,
  Heart,
  LifeBuoy,
  Lock,
  Package,
  Settings,
  User,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { ORDER_STATUSES } from '@/types/domain';
import type {
  CustomerProject,
  FavoriteRecord,
  NotificationItem,
  PromptItem,
  ServiceOrder,
  SupportTicket,
} from '@/types/domain';

type DashTab = 'orders' | 'projects' | 'favorites' | 'notifications' | 'support' | 'settings';

export default function CustomerDashboardPage() {
  const { user, loadingUser, refreshUser, openAppInvite, toggleTheme, theme } = useApp();
  const [tab, setTab] = useState<DashTab>('orders');
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [projects, setProjects] = useState<CustomerProject[]>([]);
  const [workspaceUnlocked, setWorkspaceUnlocked] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '', companyName: '' });
  const [ticketForm, setTicketForm] = useState({ subject: '', message: '' });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    const [ordRes, prjRes, favRes, prmRes, ntfRes, supRes] = await Promise.all([
      fetch('/api/orders'),
      fetch('/api/projects'),
      fetch('/api/favorites'),
      fetch('/api/prompts'),
      fetch('/api/notifications'),
      fetch('/api/support'),
    ]);

    if (ordRes.ok) setOrders(((await ordRes.json()) as { orders: ServiceOrder[] }).orders || []);
    if (prjRes.ok) {
      const pData = (await prjRes.json()) as { projects: CustomerProject[]; workspaceUnlocked: boolean };
      setProjects(pData.projects || []);
      setWorkspaceUnlocked(Boolean(pData.workspaceUnlocked));
    }
    if (favRes.ok) setFavorites(((await favRes.json()) as { favorites: FavoriteRecord[] }).favorites || []);
    if (prmRes.ok) setPrompts(((await prmRes.json()) as { prompts: PromptItem[] }).prompts || []);
    if (ntfRes.ok) setNotifications(((await ntfRes.json()) as { notifications: NotificationItem[] }).notifications || []);
    if (supRes.ok) setTickets(((await supRes.json()) as { tickets: SupportTicket[] }).tickets || []);
  }, [user]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        companyName: user.companyName || '',
      });
      void loadData();
    }
  }, [user, loadData]);

  if (loadingUser) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[var(--text-secondary)]">
        Loading your workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="avm-surface rounded-3xl p-8">
          <User className="mx-auto h-10 w-10 text-violet-400" />
          <h1 className="mt-3 text-2xl font-extrabold">Sign In to View Dashboard</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Access your orders, project progress, notifications, saved favorites, and support requests.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="avm-gradient-btn rounded-2xl px-6 py-3 text-sm font-bold">
              Login
            </Link>
            <Link href="/register" className="rounded-2xl border border-[var(--border-subtle)] px-6 py-3 text-sm font-semibold">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const favPrompts = prompts.filter((p) => favorites.some((f) => f.itemId === p.id));

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      await refreshUser();
      setStatusMsg('Profile updated successfully.');
    }
  }

  async function handleMarkNotificationsRead() {
    await fetch('/api/notifications', { method: 'POST' });
    await loadData();
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const res = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: user.fullName,
        email: user.email,
        category: 'account',
        subject: ticketForm.subject,
        message: ticketForm.message,
      }),
    });
    if (res.ok) {
      setTicketForm({ subject: '', message: '' });
      setStatusMsg('Support ticket submitted.');
      await loadData();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Customer Dashboard</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome, {user.fullName}</h1>
          <p className="text-xs text-[var(--text-muted)]">{user.email} • Unified Web &amp; Android Account</p>
        </div>
        <Link href="/download-app" className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold">
          <Download className="h-4 w-4" />
          Open Full Studio in Android App
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'projects', label: `My Projects (${projects.length})`, icon: FolderKanban },
          { id: 'favorites', label: `Saved Prompts (${favPrompts.length})`, icon: Heart },
          { id: 'notifications', label: `Notifications (${unreadCount})`, icon: Bell },
          { id: 'support', label: `Support (${tickets.length})`, icon: LifeBuoy },
          { id: 'settings', label: 'Profile & Settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as DashTab);
                setStatusMsg(null);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'avm-gradient-btn'
                  : 'avm-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="avm-surface rounded-3xl p-10 text-center">
              <p className="text-sm font-bold">No orders placed yet</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Place custom Business Video Ad and Creative Service orders from our Android App.
              </p>
            </div>
          ) : (
            orders.map((ord) => {
              const stageIdx = ORDER_STATUSES.indexOf(ord.status);
              return (
                <div key={ord.id} className="avm-surface rounded-3xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-violet-400">{ord.orderNumber}</span>
                      <h3 className="text-lg font-bold">{ord.serviceTitle || ord.videoType}</h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {ord.businessName} • {ord.preferredDuration} • {ord.preferredLanguage}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-300">
                      {ord.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[var(--text-secondary)]">{ord.productDescription}</p>

                  {/* 8-stage timeline */}
                  <div className="mt-5 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                    {ORDER_STATUSES.map((st, idx) => (
                      <div key={st} className="text-center">
                        <div
                          className={`h-1.5 rounded-full ${
                            idx <= stageIdx ? 'bg-gradient-to-r from-violet-500 to-blue-500' : 'bg-white/10'
                          }`}
                        />
                        <span className="mt-1 block truncate text-[10px] text-[var(--text-muted)]">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Projects & Downloads Tab */}
      {tab === 'projects' && (
        <div className="mt-6 space-y-4">
          {!workspaceUnlocked && (
            <div className="avm-surface-elevated flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs text-violet-200">
                <Lock className="h-4 w-4 text-violet-400" />
                <span>Deliverable file downloads &amp; AI project exports unlock inside the Android App.</span>
              </div>
              <button
                type="button"
                onClick={() => openAppInvite('Download Project Deliverables')}
                className="avm-gradient-btn rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                Unlock in App
              </button>
            </div>
          )}

          {projects.map((prj) => (
            <div key={prj.id} className="avm-surface rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{prj.title}</h3>
                <span className="text-xs font-bold text-blue-400">{prj.progressPercent}% Complete</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{prj.summary}</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                  style={{ width: `${prj.progressPercent}%` }}
                />
              </div>
              {prj.deliverableUrls.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {prj.deliverableUrls.map((d) => (
                    <a
                      key={d.url}
                      href={d.url}
                      download={d.name}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {d.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Favorites */}
      {tab === 'favorites' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favPrompts.length === 0 ? (
            <div className="avm-surface col-span-full rounded-3xl p-10 text-center text-sm text-[var(--text-secondary)]">
              No saved prompts yet. Bookmark prompts inside the Android App marketplace.
            </div>
          ) : (
            favPrompts.map((p) => (
              <div key={p.id} className="avm-surface rounded-3xl p-5">
                <span className="text-[11px] font-semibold text-violet-400">{p.categoryName}</span>
                <h3 className="mt-1 font-bold">{p.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{p.promptPreview}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="mt-6 space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleMarkNotificationsRead}
              className="rounded-xl border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold"
            >
              Mark All Read
            </button>
          </div>
          {notifications.map((n) => (
            <div key={n.id} className="avm-surface flex items-start justify-between gap-3 rounded-2xl p-4">
              <div>
                <p className="text-sm font-bold">{n.title}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{n.message}</p>
              </div>
              {!n.isRead && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400" />}
            </div>
          ))}
        </div>
      )}

      {/* Support */}
      {tab === 'support' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateTicket} className="avm-surface rounded-3xl p-6 lg:col-span-5">
            <h3 className="text-base font-bold">New Support Request</h3>
            <div className="mt-4 space-y-3">
              <input
                required
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                placeholder="Subject"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none"
              />
              <textarea
                required
                rows={4}
                value={ticketForm.message}
                onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                placeholder="Describe your issue or request..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none"
              />
              <button type="submit" className="avm-gradient-btn w-full rounded-2xl py-3 text-xs font-bold">
                Submit Ticket
              </button>
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {tickets.map((t) => (
              <div key={t.id} className="avm-surface rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-400">{t.ticketNumber}</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5">{t.status}</span>
                </div>
                <h4 className="mt-1 font-bold">{t.subject}</h4>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.message}</p>
                {t.adminReply && (
                  <p className="mt-2 rounded-xl bg-emerald-500/10 p-2.5 text-xs text-emerald-300">
                    Studio Reply: {t.adminReply}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile & Settings */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveProfile} className="avm-surface mt-6 max-w-xl rounded-3xl p-6">
          <h3 className="text-lg font-bold">Profile &amp; Preferences</h3>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Company / Brand</label>
              <input
                value={profileForm.companyName}
                onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] p-3">
              <span className="text-xs font-semibold">Theme Mode ({theme})</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold"
              >
                Switch Theme
              </button>
            </div>
          </div>
          <button type="submit" className="avm-gradient-btn mt-5 rounded-2xl px-6 py-3 text-sm font-bold">
            Save Account Settings
          </button>
        </form>
      )}
    </div>
  );
}
