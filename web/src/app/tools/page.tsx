'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Copy,
  Lock,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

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
    <div className="avm-fade-in mx-auto flex min-h-[82vh] max-w-4xl flex-col justify-between px-4 py-10 sm:px-6">
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">AI Studio</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Pick a tool or 1-click preset below, then enter your idea in the bar.
            </p>
          </div>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
            {aiConfigured ? 'Live AI Connected' : 'Setup Required in Admin'}
          </span>
        </div>

        {/* Horizontal Scrollable Pill-Chips for 11 Tools */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {tools.map((tool) => {
            const locked = !fullUnlocked && !tool.webPreviewAllowed;
            const selected = tool.key === activeKey;
            return (
              <button
                key={tool.key}
                type="button"
                onClick={() => {
                  setActiveKey(tool.key);
                  setSetupInfo(null);
                  setErrorMsg(null);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  selected
                    ? 'avm-gradient-btn font-semibold'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {locked && <Lock className="h-3 w-3 opacity-75" />}
                <span>{tool.title.replace(' Generator', '')}</span>
              </button>
            );
          })}
        </div>

        {/* 1-Click Prompt Presets */}
        <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-medium text-[var(--text-muted)]">Presets:</span>
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setActiveKey(preset.toolKey);
                setPromptInput(preset.prompt);
              }}
              className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-transparent px-3 py-1 text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Large Clean Output Card */}
        <div className="avm-surface mt-6 min-h-[300px] p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {currentTool?.title || 'Generator Output'}
            </span>
            {output && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveLocal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {savedNotice ? 'Saved' : 'Save'}
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="mt-6 space-y-3">
              <div className="h-4 w-2/3 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
              <div className="h-4 w-5/6 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
              <div className="h-4 w-1/2 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
            </div>
          ) : setupInfo ? (
            <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                AI API Key Not Configured Yet
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
                {setupInfo.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
              <Link href="/admin" className="mt-3 inline-block text-xs font-medium text-violet-400 hover:underline">
                Open Admin AI Settings →
              </Link>
            </div>
          ) : errorMsg ? (
            <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              {errorMsg}
            </div>
          ) : output ? (
            <pre className="mt-5 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--text-primary)]">
              {output}
            </pre>
          ) : (
            <div className="flex h-52 flex-col items-center justify-center text-center">
              <Sparkles className="h-6 w-6 text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-medium text-[var(--text-secondary)]">
                {currentTool?.description || 'Ready to generate.'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Type your topic or select a preset above.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Clean Media-Player Style Prompt Input Bar */}
      <form
        onSubmit={handleGenerate}
        className="avm-surface-elevated sticky bottom-4 mt-6 flex items-center gap-2 p-2 pl-4 shadow-2xl"
      >
        <input
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          placeholder={`Describe your ${currentTool?.title.replace(' Generator', '').toLowerCase() || 'idea'}...`}
          className="flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-[var(--text-muted)]"
        />
        <button
          type="submit"
          disabled={loading || !promptInput.trim()}
          className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-semibold disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
          Generate
        </button>
      </form>
    </div>
  );
}
