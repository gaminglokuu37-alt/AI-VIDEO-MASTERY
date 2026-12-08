import Link from 'next/link';
import { ArrowRight, Download, Film, Sparkles, Wand2 } from 'lucide-react';
import { getRepository } from '@/lib/db/repository';
import { getWorldForKey } from '@/lib/worlds';
import { assetPath } from '@/lib/assets';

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
    <div className="relative overflow-hidden">
      {/* Subtle Ambient World Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'radial-gradient(circle at 25% 15%, rgba(139, 92, 246, 0.16), transparent 45%), radial-gradient(circle at 80% 35%, rgba(56, 189, 248, 0.10), transparent 42%)',
        }}
      />

      <div className="avm-fade-in mx-auto max-w-6xl px-6 py-16 sm:py-24">
        {/* Minimalist Atmospheric Hero */}
        <section className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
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
              className="avm-gradient-btn inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
            >
              <Wand2 className="h-4 w-4" />
              Enter AI Studio
            </Link>
            <Link
              href="/download-app"
              className="avm-surface inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium hover:border-[var(--border-strong)]"
            >
              <Download className="h-4 w-4" />
              Android App (v{latestApp?.versionName || '1.0.0'})
            </Link>
            <Link
              href="/prompts"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Prompt Worlds
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Immersive Worlds Overview */}
        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          <Link
            href="/tools"
            style={{ backgroundImage: 'radial-gradient(circle at 90% 10%, rgba(139,92,246,0.18), transparent 65%)' }}
            className="avm-surface p-6 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <Wand2 className="h-5 w-5 text-violet-400" />
            <h2 className="mt-4 text-base font-semibold">AI Creator Worlds</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              11 focused studios for scripts, ad hooks, captions, and Veo prompts.
            </p>
          </Link>
          <Link
            href="/prompts"
            style={{ backgroundImage: 'radial-gradient(circle at 90% 10%, rgba(56,189,248,0.16), transparent 65%)' }}
            className="avm-surface p-6 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <Sparkles className="h-5 w-5 text-sky-400" />
            <h2 className="mt-4 text-base font-semibold">Prompt Marketplace</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              11 atmospheric categories crafted for Google Flow, Veo, and Reels.
            </p>
          </Link>
          <Link
            href="/services"
            style={{ backgroundImage: 'radial-gradient(circle at 90% 10%, rgba(16,185,129,0.16), transparent 65%)' }}
            className="avm-surface p-6 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <Film className="h-5 w-5 text-emerald-400" />
            <h2 className="mt-4 text-base font-semibold">Video Ad Studio</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Custom business commercials, voice-overs, thumbnails, and editing.
            </p>
          </Link>
        </section>

        {/* Featured Prompt Worlds */}
        <section className="mt-20">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">Featured Prompt Worlds</h2>
            <Link href="/prompts" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Explore all →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPrompts.map((prm) => {
              const world = getWorldForKey(prm.categoryId);
              return (
                <Link
                  key={prm.id}
                  href="/prompts"
                  style={{ backgroundImage: `radial-gradient(circle at 90% 10%, ${world.glowRgba}, transparent 65%)` }}
                  className="avm-surface flex flex-col p-5 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: world.accentHex }} />
                    {prm.categoryName}
                  </span>
                  <h3 className="mt-2.5 text-sm font-semibold">{prm.title}</h3>
                  <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {prm.promptPreview}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Creative Services */}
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
                className="avm-surface flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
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

        {/* Selected Work */}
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
                <img src={assetPath(item.thumbnailUrl)} alt={item.title} className="h-36 w-full object-cover" />
                <div className="p-4">
                  <p className="text-xs font-semibold">{item.title}</p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{item.metrics}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Floating Android App Callout */}
        <section className="mt-20">
          <div className="avm-surface-elevated flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="text-xl font-bold tracking-tight">Carry Every World in Your Pocket</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Unlock all 11 AI tools, complete Master Prompts, custom Video Ad orders, and live project deliverables free at launch in the Android App.
              </p>
            </div>
            <Link
              href="/download-app"
              className="avm-gradient-btn inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Download APK
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
