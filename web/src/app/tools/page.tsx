'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Copy,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { getWorldForKey } from '@/lib/worlds';

interface ToolInfo {
  key: string;
  title: string;
  description: string;
  webPreviewAllowed: boolean;
  fields: string[];
}

const QUICK_PRESETS = [
  {
    label: '30s Espresso Ad',
    toolKey: 'video-script',
    prompt: '30-second dark moody iced espresso commercial for Instagram Reels targeting coffee lovers',
  },
  {
    label: 'Veo Macro Orbit',
    toolKey: 'video-prompt',
    prompt: '85mm macro orbital sweep around a titanium smartwatch with soft rim lighting at 60fps',
  },
  {
    label: 'Viral Shorts Hook',
    toolKey: 'video-idea',
    prompt: '5 high-retention YouTube Shorts concepts for a new AI video creator channel',
  },
  {
    label: 'E-Commerce Promo',
    toolKey: 'ad-script',
    prompt: 'High-converting 15s product launch commercial for wireless studio earbuds',
  },
];

export default function ToolsPage() {
  const { openAppInvite } = useApp();
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [activeKey, setActiveKey] = useState('video-script');
  const [promptInput, setPromptInput] = useState('');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [fullUnlocked, setFullUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [setupInfo, setSetupInfo] = useState<string[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/ai/generate');
      const data = await res.json();
      if (res.ok) {
        setTools(data.tools || []);
        setAiConfigured(Boolean(data.aiStatus?.apiKeyConfigured));
        setFullUnlocked(Boolean(data.fullSuiteUnlocked));
      }
    }
    void load();
  }, []);

  const currentTool = tools.find((t) => t.key === activeKey);
  const world = getWorldForKey(activeKey);

  async function handleGenerate(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!promptInput.trim()) return;
    setLoading(true);
    setOutput(null);
    setSetupInfo(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolKey: activeKey,
          inputs: { prompt: promptInput.trim() },
        }),
      });
      const data = await res.json();
      if (res.status === 403 && data.code === 'APP_ONLY_FEATURE') {
        openAppInvite(currentTool?.title || 'AI Creator Tool', data.error);
        return;
      }
      if (res.status === 503 && data.code === 'AI_NOT_CONFIGURED') {
        setSetupInfo(data.setupInstructions || []);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error || 'AI generation failed.');
        return;
      }
      setOutput(data.output);
    } catch {
      setErrorMsg('Network error running AI tool.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleSaveLocal() {
    if (!output) return;
    const prev = JSON.parse(localStorage.getItem('avm-saved-generations') || '[]') as Array<unknown>;
    localStorage.setItem(
      'avm-saved-generations',
      JSON.stringify([{ tool: activeKey, prompt: promptInput, output, at: new Date().toISOString() }, ...prev])
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  }

  return (
    <div className="relative min-h-[88vh] overflow-hidden">
      {/* Ambient Atmospheric World Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${world.glowRgba}, transparent 52%), radial-gradient(circle at 82% 72%, ${world.secondaryGlowRgba}, transparent 45%)`,
        }}
      />

      <div className="avm-fade-in mx-auto flex min-h-[86vh] max-w-4xl flex-col justify-between px-4 py-10 sm:px-6">
        <div>
          {/* World Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full transition-colors duration-500"
                style={{ backgroundColor: world.accentHex, boxShadow: `0 0 14px ${world.accentHex}` }}
              />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-muted)]">
                  {world.label}
                </p>
                <h1 className="text-2xl font-bold tracking-tight">
                  {currentTool?.title || 'AI Studio'}
                </h1>
              </div>
            </div>

            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] backdrop-blur-xl">
              {aiConfigured ? 'Live AI Ready' : 'Setup Required in Admin'}
            </span>
          </div>

          {/* Horizontal Scrollable Pill-Chips for Worlds / Tools */}
          <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
            {tools.map((tool) => {
              const locked = !fullUnlocked && !tool.webPreviewAllowed;
              const selected = tool.key === activeKey;
              const tWorld = getWorldForKey(tool.key);
              return (
                <button
                  key={tool.key}
                  type="button"
                  onClick={() => {
                    setActiveKey(tool.key);
                    setSetupInfo(null);
                    setErrorMsg(null);
                  }}
                  style={
                    selected
                      ? { backgroundColor: tWorld.pillTint, borderColor: tWorld.accentHex }
                      : undefined
                  }
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    selected
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {locked && <Lock className="h-3 w-3 opacity-70" />}
                  <span>{tool.title.replace(' Generator', '')}</span>
                </button>
              );
            })}
          </div>

          {/* Soft Layered World Stage */}
          <div
            className="mt-6 min-h-[340px] rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 backdrop-blur-2xl transition-all duration-500 sm:p-9"
            style={{
              boxShadow: `0 24px 80px -32px ${world.glowRgba}`,
            }}
          >
            <div className="flex items-center justify-between pb-5">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Sparkles className="h-3.5 w-3.5" style={{ color: world.accentHex }} />
                <span>{output ? 'Generated Session' : currentTool?.description || 'Ready'}</span>
              </div>

              {output && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium transition hover:border-[var(--border-strong)]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveLocal}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium transition hover:border-[var(--border-strong)]"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {savedNotice ? 'Saved' : 'Save'}
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="h-4 w-1/2 animate-pulse rounded-full bg-white/[0.06]" />
                <div className="h-4 w-full animate-pulse rounded-full bg-white/[0.06]" />
                <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/[0.06]" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.06]" />
              </div>
            ) : setupInfo ? (
              <div className="mt-4 rounded-2xl bg-amber-500/10 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  AI API Key Not Configured Yet
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {setupInfo.map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
                <Link href="/admin" className="mt-3 inline-block text-xs font-medium text-violet-300 hover:underline">
                  Configure in Admin →
                </Link>
              </div>
            ) : errorMsg ? (
              <div className="mt-4 rounded-2xl bg-rose-500/10 p-4 text-xs text-rose-300">
                {errorMsg}
              </div>
            ) : output ? (
              <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-[var(--text-primary)]">
                {output}
              </pre>
            ) : (
              <div className="flex h-52 flex-col items-center justify-center text-center">
                <p className="max-w-md text-sm text-[var(--text-secondary)]">
                  Choose a preset below or enter your creative direction in the floating dock to enter this world.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setActiveKey(preset.toolKey);
                        setPromptInput(preset.prompt);
                      }}
                      className="rounded-full border border-[var(--border-subtle)] bg-white/[0.03] px-3.5 py-1.5 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Signature Floating Now-Playing Style Dock */}
        <form
          onSubmit={handleGenerate}
          className="sticky bottom-5 mt-8 rounded-[28px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2.5 pl-4 shadow-2xl backdrop-blur-2xl"
          style={{
            boxShadow: `0 20px 60px -15px rgba(0,0,0,0.65), 0 0 36px -14px ${world.glowRgba}`,
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${loading ? 'animate-ping' : ''}`}
              style={{ backgroundColor: world.accentHex }}
            />
            <input
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={`Create inside ${world.label}...`}
              className="flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[var(--text-muted)]"
            />
            <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
              {loading ? 'Generating...' : currentTool?.title.replace(' Generator', '')}
            </span>
            <button
              type="submit"
              disabled={loading || !promptInput.trim()}
              aria-label="Generate"
              className="avm-gradient-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-35"
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
