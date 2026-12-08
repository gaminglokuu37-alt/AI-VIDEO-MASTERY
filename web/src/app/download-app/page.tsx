'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { AppVersion } from '@/types/domain';
import { assetPath } from '@/lib/assets';

export default function DownloadAppPage() {
  const [latest, setLatest] = useState<AppVersion | null>(null);
  const [apkBuilt, setApkBuilt] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadVersionInfo() {
    const res = await fetch('/api/app-version', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setLatest(data.latest);
      setApkBuilt(Boolean(data.apkBuilt));
    }
  }

  useEffect(() => {
    void loadVersionInfo();
  }, []);

  async function handleDownloadApk() {
    setDownloading(true);
    setNotice(null);
    try {
      const targetUrl = latest?.apkUrl || '/api/apk/download';
      const res = await fetch(targetUrl);
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('application/json')) {
        const data = await res.json();
        setNotice(
          data.message ||
            'APK binary has not been compiled in this server environment yet. Follow the release build guide in docs/ANDROID_APK_BUILD_GUIDE.md.'
        );
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AI-Video-Mastery-v${latest?.versionName || '1.0.0'}.apk`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setNotice('Network error while checking APK download.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="avm-surface-elevated rounded-3xl p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <img src={assetPath('/images/logo.svg')} alt="AI Video Mastery App Logo" className="h-14 w-14 rounded-2xl shadow-lg" />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                  Free Launch Edition • No Subscription
                </span>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  AI VIDEO MASTERY for Android
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Get the full creative studio in your pocket: all 11 AI Creator Tools, complete 11-category Master Prompt Marketplace, custom Business Video Ad &amp; Creative Service ordering with file uploads, and live Project Deliverable downloads.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-black/25 p-3">
                <p className="text-xs text-[var(--text-muted)]">Version</p>
                <p className="mt-0.5 text-sm font-bold">v{latest?.versionName || '1.0.0'}</p>
              </div>
              <div className="rounded-2xl bg-black/25 p-3">
                <p className="text-xs text-[var(--text-muted)]">File Size</p>
                <p className="mt-0.5 text-sm font-bold">{latest?.fileSize || '24.8 MB'}</p>
              </div>
              <div className="rounded-2xl bg-black/25 p-3">
                <p className="text-xs text-[var(--text-muted)]">Build Status</p>
                <p className={`mt-0.5 text-sm font-bold ${apkBuilt ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {apkBuilt ? 'APK Ready' : 'Source Ready'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadApk}
                disabled={downloading}
                className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading ? 'Checking APK...' : `Download APK (v${latest?.versionName || '1.0.0'})`}
              </button>
              <button
                type="button"
                onClick={() => void loadVersionInfo()}
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] px-4 py-3.5 text-sm font-semibold hover:bg-white/5"
              >
                <RefreshCw className="h-4 w-4" />
                Check for Updates
              </button>
            </div>

            {notice && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 lg:col-span-5">
            <img src={assetPath('/images/app-screen-1.svg')} alt="App Home Screen" className="rounded-2xl border border-[var(--border-subtle)]" />
            <img src={assetPath('/images/app-screen-2.svg')} alt="App Create Studio" className="rounded-2xl border border-[var(--border-subtle)]" />
            <img src={assetPath('/images/app-screen-3.svg')} alt="App Projects Tracker" className="rounded-2xl border border-[var(--border-subtle)]" />
          </div>
        </div>
      </div>

      {/* Feature Highlights + Release Notes + Install Guide */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="avm-surface rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Smartphone className="h-5 w-5 text-violet-400" />
            Release Notes (v{latest?.versionName || '1.0.0'})
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {latest?.releaseNotes ||
              'Initial launch featuring 11 AI Creator Tools, Master Prompt Marketplace, Video Ad Studio, and real-time order tracking.'}
          </p>
          <ul className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              5-Tab Hidara-inspired navigation (Home, Explore, Create, My Projects, Profile)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Built-in App Update Checker synced with Admin App Version Manager
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Dark Navy &amp; Light Theme support
            </li>
          </ul>
        </div>

        <div className="avm-surface rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            Android APK Installation Steps
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-[var(--text-secondary)]">
            <li>Tap <strong>Download APK</strong> above to save the signed release package.</li>
            <li>Open the downloaded `.apk` file from your browser or Android Files app.</li>
            <li>If prompted, tap <strong>Settings → Allow from this source</strong> for safe sideloading.</li>
            <li>Tap <strong>Install</strong> and sign in with your existing AI Video Mastery account.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
