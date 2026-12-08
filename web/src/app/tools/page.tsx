'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Lock, Sparkles, Wand2 } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface ToolInfo {
  key: string;
  title: string;
  description: string;
  webPreviewAllowed: boolean;
  fields: string[];
}

export default function ToolsPage() {
  const { openAppInvite } = useApp();
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [activeKey, setActiveKey] = useState('video-script');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [aiConfigured, setAiConfigured] = useState(false);
  const [fullUnlocked, setFullUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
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

  async function handleRunTool(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setOutput(null);
    setSetupInfo(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolKey: activeKey, inputs }),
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">AI Creator Tools</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            11 AI Tools — Real Configurable AI API
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Try 3 starter preview tools on the web. All 11 creator tools unlock free inside the Android App. Zero fake hardcoded AI responses.
          </p>
        </div>

        <span
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            aiConfigured
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-amber-500/15 text-amber-300'
          }`}
        >
          {aiConfigured ? 'Live AI API Connected' : 'AI API Setup Required in Admin'}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Tool Selector */}
        <div className="space-y-2 lg:col-span-4">
          {tools.map((tool) => {
            const isLocked = !fullUnlocked && !tool.webPreviewAllowed;
            const selected = tool.key === activeKey;
            return (
              <button
                key={tool.key}
                type="button"
                onClick={() => {
                  setActiveKey(tool.key);
                  setInputs({});
                  setOutput(null);
                  setSetupInfo(null);
                  setErrorMsg(null);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                  selected
                    ? 'avm-surface-elevated border-violet-400'
                    : 'avm-surface hover:border-[var(--border-strong)]'
                }`}
              >
                <div>
                  <p className="text-sm font-bold">{tool.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {tool.webPreviewAllowed ? 'Free Web Preview' : 'Android App Exclusive'}
                  </p>
                </div>
                {isLocked ? (
                  <Lock className="h-4 w-4 shrink-0 text-violet-400" />
                ) : (
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tool Panel */}
        <div className="lg:col-span-8">
          <form onSubmit={handleRunTool} className="avm-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-extrabold">{currentTool?.title || 'Select a Tool'}</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{currentTool?.description}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(currentTool?.fields || []).map((field) => (
                <div key={field}>
                  <label className="mb-1.5 block text-xs font-semibold capitalize">
                    {field.replace(/([A-Z])/g, ' $1')}
                  </label>
                  <input
                    required
                    value={inputs[field] || ''}
                    onChange={(e) => setInputs((prev) => ({ ...prev, [field]: e.target.value }))}
                    placeholder={`Enter ${field}...`}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-violet-400"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="avm-gradient-btn mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" />
              {loading ? 'Generating...' : 'Run AI Generator'}
            </button>

            {setupInfo && (
              <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  AI API Key Not Configured Yet
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {setupInfo.map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
                <Link
                  href="/admin"
                  className="mt-3 inline-block text-xs font-semibold text-blue-400 hover:underline"
                >
                  Configure AI Provider in Admin Dashboard →
                </Link>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 rounded-2xl bg-rose-500/15 p-4 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            {output && (
              <div className="mt-6 rounded-2xl border border-[var(--border-strong)] bg-black/30 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Generated Output
                </p>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--text-primary)]">
                  {output}
                </pre>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
