'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Heart, Lock, Search, Sparkles } from 'lucide-react';
import type { Category, PromptItem } from '@/types/domain';
import { useApp } from '@/components/providers/AppProvider';
import { AppGateBanner } from '@/components/ui/AppGateBanner';
import { getWorldForKey } from '@/lib/worlds';
import { STATIC_CATEGORIES, STATIC_PROMPTS } from '@/lib/static-catalog';

interface PromptWithLock extends PromptItem {
  lockedOnWeb?: boolean;
}

export default function PromptsMarketplacePage() {
  const { openAppInvite } = useApp();
  const [prompts, setPrompts] = useState<PromptWithLock[]>(STATIC_PROMPTS);
  const [categories, setCategories] = useState<Category[]>(STATIC_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [fullAccessUnlocked, setFullAccessUnlocked] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (search.trim()) params.set('search', search.trim());
        const res = await fetch(`/api/prompts?${params.toString()}`);
        const contentType = res.headers.get('content-type') || '';
        if (active && res.ok && contentType.includes('application/json')) {
          const data = await res.json();
          setPrompts(data.prompts || []);
          setCategories(data.categories || []);
          setFullAccessUnlocked(Boolean(data.fullAccessUnlocked));
          return;
        }
      } catch {
        // Static export fallback below
      } finally {
        if (active) setLoading(false);
      }

      if (active) {
        let filtered = [...STATIC_PROMPTS];
        if (selectedCategory !== 'all') {
          filtered = filtered.filter((p) => p.categoryId === selectedCategory);
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q) ||
              p.tags.some((t) => t.toLowerCase().includes(q))
          );
        }
        setPrompts(filtered);
        setCategories(STATIC_CATEGORIES);
        setFullAccessUnlocked(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [selectedCategory, search]);

  const activeWorld = getWorldForKey(selectedCategory === 'all' ? 'video-script' : selectedCategory);

  async function handleCopyFullPrompt(prompt: PromptWithLock) {
    const res = await fetch(`/api/prompts/${prompt.id}`, { method: 'POST' });
    const data = await res.json();
    if (res.status === 403 && data.code === 'APP_ONLY_FEATURE') {
      openAppInvite(`Unlock "${prompt.title}"`, data.error);
      return;
    }
    if (res.status === 401) {
      openAppInvite('Sign In & Use Android App', 'Sign in inside the Android App to unlock and copy full Master Prompts.');
      return;
    }
    if (res.ok && data.fullPrompt) {
      await navigator.clipboard.writeText(data.fullPrompt);
      setCopiedId(prompt.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }

  async function handleFavorite(promptId: string) {
    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemType: 'prompt', itemId: promptId }),
    });
    const data = await res.json();
    if (res.status === 403 && data.code === 'APP_ONLY_FEATURE') {
      openAppInvite('Save Favorites in Android App', data.error);
      return;
    }
    if (res.status === 401) {
      openAppInvite('Save Favorites in Android App', 'Sign in on the Android App to bookmark your favorite prompts.');
      return;
    }
    if (res.ok) {
      setFavoriteIds((prev) =>
        data.favorited ? [...prev, promptId] : prev.filter((id) => id !== promptId)
      );
    }
  }

  return (
    <div className="relative min-h-[85vh]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 22% 14%, ${activeWorld.glowRgba}, transparent 45%)`,
        }}
      />

      <div className="avm-fade-in mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {fullAccessUnlocked ? 'Prompt Library' : 'Prompt Worlds'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Every prompt carries its own mood, lens, and production atmosphere.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search worlds..."
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2.5 pl-10 pr-4 text-sm outline-none backdrop-blur-xl focus:border-[var(--border-strong)]"
            />
          </div>
        </div>

        {/* Horizontal Scrollable Pill-Chips */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
              selectedCategory === 'all'
                ? 'avm-gradient-btn font-semibold'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            All Worlds ({categories.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedCategory === cat.id
                  ? 'avm-gradient-btn font-semibold'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {cat.name.replace(' Prompts', '')}
            </button>
          ))}
        </div>

        {!fullAccessUnlocked && (
          <div className="mt-6">
            <AppGateBanner
              compact
              title="Preview Mode on Web"
              description="Unlock full copyable prompts and step-by-step instructions free inside the Android App."
            />
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="avm-shimmer h-64 rounded-[20px] p-5" />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="avm-surface mt-8 p-12 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-[var(--text-muted)]" />
            <p className="mt-3 text-sm font-semibold">No matching prompt worlds</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {prompts.map((prm) => {
              const isFav = favoriteIds.includes(prm.id);
              const itemWorld = getWorldForKey(prm.categoryId);
              return (
                <div
                  key={prm.id}
                  style={{
                    backgroundImage: `radial-gradient(circle at 90% 10%, ${itemWorld.glowRgba}, transparent 60%)`,
                  }}
                  className="avm-surface group flex flex-col p-6 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: itemWorld.accentHex }}
                      />
                      {prm.categoryName}
                    </span>
                    <span>{prm.aiModel}</span>
                  </div>
                  <h2 className="mt-3 text-base font-semibold tracking-tight">{prm.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {prm.description}
                  </p>

                  <div className="mt-4 rounded-2xl bg-black/25 p-3.5 font-mono text-xs text-[var(--text-secondary)]">
                    {prm.fullPrompt ? prm.fullPrompt : prm.promptPreview}
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <button
                      type="button"
                      onClick={() => void handleCopyFullPrompt(prm)}
                      className="avm-gradient-btn flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold"
                    >
                      {prm.lockedOnWeb ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Unlock in App
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {copiedId === prm.id ? 'Copied' : 'Copy Prompt'}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleFavorite(prm.id)}
                      aria-label="Favorite prompt"
                      className={`rounded-full border border-[var(--border-subtle)] p-2.5 transition ${
                        isFav ? 'text-rose-400' : 'text-[var(--text-secondary)] hover:text-rose-400'
                      }`}
                    >
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
