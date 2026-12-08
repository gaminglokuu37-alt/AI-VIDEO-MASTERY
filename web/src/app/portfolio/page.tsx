import type { Metadata } from 'next';
import Link from 'next/link';
import { getRepository } from '@/lib/db/repository';
import { assetPath } from '@/lib/assets';

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Explore AI-powered commercials, product ads, restaurant reels, and real estate video productions.',
};

export default async function PortfolioPage() {
  const repo = getRepository();
  const items = await repo.listPortfolio();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Studio Showcase</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Commercials &amp; Creative Portfolio</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Sample campaigns spanning product launches, food &amp; restaurant ads, luxury real estate, and streetwear promotions.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="avm-surface overflow-hidden rounded-3xl">
            <img src={assetPath(item.thumbnailUrl)} alt={item.title} className="h-60 w-full object-cover" />
            <div className="p-6">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-blue-500/15 px-3 py-1 font-semibold text-blue-300">
                  {item.category}
                </span>
                <span className="text-[var(--text-muted)]">Duration: {item.duration}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold">{item.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs">
                <span className="text-[var(--text-muted)]">Client: {item.clientName}</span>
                <span className="font-semibold text-emerald-400">{item.metrics}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link href="/services/video-ads" className="avm-gradient-btn inline-flex rounded-2xl px-6 py-3.5 text-sm font-bold">
          Request a Custom Video Ad
        </Link>
      </div>
    </div>
  );
}
