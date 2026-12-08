'use client';

import React from 'react';
import Link from 'next/link';
import { Download, Lock } from 'lucide-react';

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
    <div className={`avm-surface flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center ${compact ? 'p-5' : 'p-6 sm:p-8'}`}>
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
          <Lock className="h-3.5 w-3.5" />
          Android App Exclusive
        </div>
        <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{description}</p>
      </div>
      <Link
        href="/download-app"
        className="avm-gradient-btn inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
      >
        <Download className="h-3.5 w-3.5" />
        Get Android App
      </Link>
    </div>
  );
}
