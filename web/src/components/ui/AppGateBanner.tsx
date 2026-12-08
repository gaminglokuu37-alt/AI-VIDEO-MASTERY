'use client';

import React from 'react';
import Link from 'next/link';
import { Download, Lock, Smartphone } from 'lucide-react';

export function AppGateBanner({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`avm-surface-elevated relative overflow-hidden rounded-3xl ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
            <Lock className="h-3.5 w-3.5" />
            Android App Exclusive Workspace
          </div>
          <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)] sm:text-xl">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
        </div>
        <Link
          href="/download-app"
          className="avm-gradient-btn inline-flex shrink-0 items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <Smartphone className="h-4 w-4" />
          Download APK Free
          <Download className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
