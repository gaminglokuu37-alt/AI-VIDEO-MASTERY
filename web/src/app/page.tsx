import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Film,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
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
    <div>
      {/* Hero Section */}
      <section className="avm-hero-grid relative overflow-hidden border-b border-[var(--border-subtle)] py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              {cms.announcementBanner}
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="avm-gradient-text">{cms.heroTitle}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {cms.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/download-app"
                className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
              >
                <Download className="h-4 w-4" />
                Download Android App (v{latestApp?.versionName || '1.0.0'})
              </Link>
              <Link
                href="/prompts"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-3.5 text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Preview Prompt Store
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] px-5 py-3.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Try Free Web Tools
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="avm-surface rounded-2xl p-3.5">
                <p className="text-xl font-extrabold text-[var(--text-primary)]">11 Tools</p>
                <p className="text-xs text-[var(--text-muted)]">Real AI Script &amp; Prompt Suite</p>
              </div>
              <div className="avm-surface rounded-2xl p-3.5">
                <p className="text-xl font-extrabold text-[var(--text-primary)]">11 Categories</p>
                <p className="text-xs text-[var(--text-muted)]">Veo, Flow &amp; Commercial Prompts</p>
              </div>
              <div className="avm-surface col-span-2 rounded-2xl p-3.5 sm:col-span-1">
                <p className="text-xl font-extrabold text-emerald-400">Free Launch</p>
                <p className="text-xs text-[var(--text-muted)]">No Subscription Required</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="avm-surface relative rounded-3xl p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-violet-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Full Mobile Creator Studio
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                  Android APK Ready
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <img
                  src="/images/app-screen-1.svg"
                  alt="AI Video Mastery Home Tab"
                  className="w-full rounded-2xl border border-[var(--border-subtle)]"
                />
                <img
                  src="/images/app-screen-2.svg"
                  alt="AI Video Mastery Create Tab"
                  className="w-full rounded-2xl border border-[var(--border-subtle)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Creative Services</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Business Video Ads &amp; Creative Production
            </h2>
          </div>
          <Link href="/services" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:underline">
            Explore All {services.length} Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/services/${srv.slug}`}
              className="avm-surface group rounded-3xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300">
                  <Film className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                  ~{srv.turnaroundDays} days
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold group-hover:text-violet-300">{srv.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{srv.tagline}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {srv.features.slice(0, 2).map((feat) => (
                  <span
                    key={feat}
                    className="rounded-lg bg-black/25 px-2.5 py-1 text-[11px] text-[var(--text-muted)]"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Prompts Preview */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Prompt Marketplace</p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Featured Master Prompts</h2>
            </div>
            <Link href="/prompts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-400 hover:underline">
              Browse All Prompts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPrompts.map((prm) => (
              <div key={prm.id} className="avm-surface flex flex-col rounded-3xl p-4">
                <img
                  src={prm.coverImage}
                  alt={prm.title}
                  className="h-36 w-full rounded-2xl object-cover"
                />
                <span className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-violet-400">
                  {prm.categoryName}
                </span>
                <h3 className="mt-1 text-base font-bold">{prm.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {prm.promptPreview}
                </p>
                <div className="mt-auto pt-4">
                  <Link
                    href="/prompts"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/5 py-2 text-xs font-semibold hover:bg-white/10"
                  >
                    Preview Prompt
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">Recent Productions</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Portfolio Showcase</h2>
          </div>
          <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:underline">
            View Full Portfolio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPortfolio.map((item) => (
            <div key={item.id} className="avm-surface overflow-hidden rounded-3xl">
              <img src={item.thumbnailUrl} alt={item.title} className="h-40 w-full object-cover" />
              <div className="p-4">
                <span className="text-[11px] font-semibold text-blue-400">{item.category}</span>
                <h3 className="mt-1 text-sm font-bold">{item.title}</h3>
                <p className="mt-1 text-xs text-emerald-400">{item.metrics}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Android App Promotion Section */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="avm-surface-elevated grid items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
              <Layers className="h-3.5 w-3.5" />
              One Account • Web Discovery + Full Android Studio
            </span>
            <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              Unlock the Complete Creator Studio in the Android App
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              While the website provides previews, portfolio showcase, tutorials, and account access, the official Android APK unlocks all 11 AI Creator Tools, full copyable Master Prompts, custom Business Video Ad ordering with asset uploads, and live Project Deliverable downloads — free at launch.
            </p>
            <ul className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
              {[
                'Simple 5-tab mobile navigation',
                'Full 11-category Prompt Marketplace',
                'Custom Video Ad & Creative Service studio',
                'Real-time 8-stage Order & Project tracker',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2 text-[var(--text-primary)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/download-app"
                className="avm-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
              >
                <Download className="h-4 w-4" />
                Go to APK Download Page
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] px-5 py-3.5 text-sm font-semibold hover:bg-white/5"
              >
                <ShieldCheck className="h-4 w-4 text-violet-400" />
                Create Free Account
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-5">
            <img
              src="/images/app-screen-3.svg"
              alt="Android App Project Tracker"
              className="w-60 rounded-3xl border border-[var(--border-strong)] shadow-2xl"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
