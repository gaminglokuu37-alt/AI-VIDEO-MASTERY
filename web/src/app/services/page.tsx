import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Film, Sparkles } from 'lucide-react';
import { getRepository } from '@/lib/db/repository';
import { VIDEO_AD_TYPES } from '@/lib/constants';
import { AppGateBanner } from '@/components/ui/AppGateBanner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Explore Services',
  description: 'Business Video Ad Services, AI Voice-over, Thumbnail Design, Logo, Brand Identity, Video Editing & more.',
};

export default async function ServicesPage() {
  const repo = getRepository();
  const services = await repo.listServices();
  const videoAdServices = services.filter((s) => s.serviceGroup === 'video_ad');
  const creativeServices = services.filter((s) => s.serviceGroup === 'creative');

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Production Studio</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          Business Video Ads &amp; Creative Services
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Explore every commercial video format and creative service offered by AI VIDEO MASTERY. Full custom ordering with logo uploads and project tracking is unlocked inside our Android App.
        </p>
      </div>

      {/* Business Video Ad Categories Banner */}
      <section className="mt-10">
        {videoAdServices.map((srv) => (
          <div key={srv.id} className="avm-surface-elevated rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
                  <Film className="h-3.5 w-3.5" />
                  Flagship Commercial Service
                </span>
                <h2 className="mt-3 text-2xl font-extrabold">{srv.title}</h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{srv.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {VIDEO_AD_TYPES.map((type) => (
                    <span
                      key={type}
                      className="rounded-xl border border-[var(--border-subtle)] bg-black/25 px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                href={`/services/${srv.slug}`}
                className="avm-gradient-btn inline-flex shrink-0 items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
              >
                Open Video Ad Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </section>

      {/* 10 Additional Creative Services */}
      <section className="mt-12">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-400" />
          <h2 className="text-2xl font-extrabold">Additional Creative Services</h2>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creativeServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/services/${srv.slug}`}
              className="avm-surface group flex flex-col rounded-3xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-blue-500/15 px-2.5 py-1 font-semibold text-blue-300">
                  Creative Service
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  {srv.turnaroundDays}d turnaround
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold group-hover:text-violet-300">{srv.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{srv.tagline}</p>
              <ul className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)]">
                {srv.deliverables.slice(0, 3).map((d) => (
                  <li key={d}>• {d}</li>
                ))}
              </ul>
              <div className="mt-auto pt-5 text-xs font-semibold text-blue-400">
                View Details &amp; Order Form →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-12">
        <AppGateBanner
          title="Place & Track Orders Seamlessly in the Android App"
          description="Web visitors can preview every creative service and inspect deliverables. Direct order submission with file uploads and real-time push notifications is protected for our Android App."
        />
      </div>
    </div>
  );
}
