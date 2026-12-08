'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Heart, Lock, Search, Sparkles } from 'lucide-react';
import type { Category, PromptItem } from '@/types/domain';
import { useApp } from '@/components/providers/AppProvider';
import { AppGateBanner } from '@/components/ui/AppGateBanner';

interface PromptWithLock extends PromptItem {
  lockedOnWeb?: boolean;
}

export default function PromptsMarketplacePage() {
  const { openAppInvite } = useApp();
  const [prompts, setPrompts] = useState<PromptWithLock[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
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
        const data = await res.json();
        if (active && res.ok) {
          setPrompts(data.prompts || []);
          setCategories(data.categories || []);
          setFullAccessUnlocked(Boolean(data.fullAccessUnlocked));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [selectedCategory, search]);

  async function handleCopyFullPrompt(prompt: PromptWithLock) {
    const res = await fetch(`/api/prompts/${prompt.id}`, { method: 'POST' });
    const data = await res.json();
    if (res.status === 403 && data.code === 'APP_ONLY_FEATURE') {
      openAppInvite(`Unlock "${prompt.title}"`, data.error);
      return;
    }
    if (res.status === 401) {
      openAppInvite(`Sign In & Use Android App`, 'Sign in inside the AI Video Mastery Android App to unlock and copy full Master Prompts.');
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
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-400">
            AI Master Prompt Marketplace
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            {fullAccessUnlocked ? 'Full Prompt Library' : 'Prompt Marketplace Preview'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Browse 11 specialized categories engineered for Google Flow / Veo, commercials, Shorts, Reels, storytelling, and photorealistic AI visuals.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prompts, tags, models..."
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-400"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'avm-gradient-btn'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
          }`}
        >
          All Categories ({categories.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === cat.id
                ? 'avm-gradient-btn'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {!fullAccessUnlocked && (
        <div className="mt-6">
          <AppGateBanner
            compact
            title="Preview Mode on Web — Full Copyable Prompts Unlocked Free in Android App"
            description="For server-side IP protection, full prompt formulas, instructions, and example outputs are delivered exclusively to verified Android App sessions."
          />
        </div>
      )}

      {/* Prompt Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="avm-surface h-80 animate-pulse rounded-3xl p-5" />
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <div className="avm-surface mt-8 rounded-3xl p-12 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-violet-400" />
          <h3 className="mt-3 text-lg font-bold">No matching prompts found</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try clearing your search filter or picking another category.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {prompts.map((prm) => {
            const isFav = favoriteIds.includes(prm.id);
            return (
              <div key={prm.id} className="avm-surface flex flex-col overflow-hidden rounded-3xl">
                <img src={prm.coverImage} alt={prm.title} className="h-44 w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-300">
                      {prm.categoryName}
                    </span>
                    <span className="text-[var(--text-muted)]">{prm.aiModel}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold">{prm.title}</h2>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{prm.description}</p>

                  <div className="mt-3 rounded-2xl border border-[var(--border-subtle)] bg-black/25 p-3 font-mono text-xs text-[var(--text-secondary)]">
                    {prm.fullPrompt ? prm.fullPrompt : prm.promptPreview}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {prm.tags.map((t) => (
                      <span key={t} className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <button
                      type="button"
                      onClick={() => void handleCopyFullPrompt(prm)}
                      className="avm-gradient-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold"
                    >
                      {prm.lockedOnWeb ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Unlock in App
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {copiedId === prm.id ? 'Copied Full Prompt!' : 'Copy Prompt'}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleFavorite(prm.id)}
                      aria-label="Favorite prompt"
                      className={`rounded-xl border border-[var(--border-subtle)] p-2.5 transition ${
                        isFav ? 'text-rose-400' : 'text-[var(--text-secondary)] hover:text-rose-400'
                      }`}
                    >
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
