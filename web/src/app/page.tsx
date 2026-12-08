import Link from 'next/link';
import { ArrowRight, Download, Film, Sparkles, Wand2 } from 'lucide-react';
import { getRepository } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const repo = getRepository();
  const [cms, services, prompts, portfolio, latestApp] = await Promise.all([
    repo.getCmsContent(),
    repo.listServices(),
    repo.listPrompts(),
    repo.listPortfolio(),
    repo.getLatestActiveAppVersion(),
  ]);

  const featuredServices = services.slice(0, 6);
  const featuredPrompts = prompts.filter((p) => p.isFeatured).slice(0, 4);
  const featuredPortfolio = portfolio.slice(0, 4);

  return (
    <div className="avm-fade-in mx-auto max-w-6xl px-6 py-14 sm:py-20">
      {/* Minimalist Hero */}
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          {cms.announcementBanner}
        </span>

        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
          {cms.heroTitle}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {cms.heroSubtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/tools"
            className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
          >
            <Wand2 className="h-4 w-4" />
            Open AI Studio
          </Link>
          <Link
            href="/download-app"
            className="avm-surface inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium hover:border-[var(--border-strong)]"
          >
            <Download className="h-4 w-4" />
            Android App (v{latestApp?.versionName || '1.0.0'})
          </Link>
          <Link
            href="/prompts"
            className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Prompt Store
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Quick Pillars */}
      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Link href="/tools" className="avm-surface p-6 hover:border-[var(--border-strong)]">
          <Wand2 className="h-5 w-5 text-violet-400" />
          <h2 className="mt-4 text-base font-semibold">11 AI Creator Tools</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Scripts, ad hooks, captions, hashtags, and Veo video prompts.
          </p>
        </Link>
        <Link href="/prompts" className="avm-surface p-6 hover:border-[var(--border-strong)]">
          <Sparkles className="h-5 w-5 text-blue-400" />
          <h2 className="mt-4 text-base font-semibold">11 Prompt Categories</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Curated Google Flow, Veo, Shorts, Reels, and commercial formulas.
          </p>
        </Link>
        <Link href="/services" className="avm-surface p-6 hover:border-[var(--border-strong)]">
          <Film className="h-5 w-5 text-emerald-400" />
          <h2 className="mt-4 text-base font-semibold">Video Ad Studio</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Custom business commercials, voice-overs, thumbnails, and editing.
          </p>
        </Link>
      </section>

      {/* Services */}
      <section className="mt-20">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Creative Services</h2>
          <Link href="/services" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/services/${srv.slug}`}
              className="avm-surface flex flex-col justify-between p-6 hover:border-[var(--border-strong)]"
            >
              <div>
                <h3 className="text-sm font-semibold">{srv.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {srv.tagline}
                </p>
              </div>
              <span className="mt-5 text-[11px] font-medium text-[var(--text-muted)]">
                ~{srv.turnaroundDays} days turnaround
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Prompts */}
      <section className="mt-20">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Featured Prompts</h2>
          <Link href="/prompts" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Explore marketplace →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPrompts.map((prm) => (
            <Link
              key={prm.id}
              href="/prompts"
              className="avm-surface flex flex-col p-5 hover:border-[var(--border-strong)]"
            >
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {prm.categoryName}
              </span>
              <h3 className="mt-2 text-sm font-semibold">{prm.title}</h3>
              <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                {prm.promptPreview}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Portfolio */}
      <section className="mt-20">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Selected Work</h2>
          <Link href="/portfolio" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Portfolio →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPortfolio.map((item) => (
            <div key={item.id} className="avm-surface overflow-hidden">
              <img src={item.thumbnailUrl} alt={item.title} className="h-36 w-full object-cover" />
              <div className="p-4">
                <p className="text-xs font-semibold">{item.title}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">{item.metrics}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Minimalist App Banner */}
      <section className="mt-20">
        <div className="avm-surface flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold tracking-tight">Full Creative Studio on Android</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Unlock all 11 AI tools, complete Master Prompts, custom Video Ad orders, and live project deliverables free at launch.
            </p>
          </div>
          <Link
            href="/download-app"
            className="avm-gradient-btn inline-flex shrink-0 items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Download APK
          </Link>
        </div>
      </section>
    </div>
  );
}
