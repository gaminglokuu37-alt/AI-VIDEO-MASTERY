import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Layers, Mail, MessageCircle, Shield, Smartphone, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about AI VIDEO MASTERY by Senura Milshan — our mission to unify AI video creation, digital prompts, and business advertising services.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="avm-surface rounded-3xl p-8 sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
          <Sparkles className="h-3.5 w-3.5" />
          About AI VIDEO MASTERY
        </span>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
          Create Better. Create Smarter.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
          Founded by <strong>Senura Milshan</strong>, AI VIDEO MASTERY was engineered to eliminate fragmented creator workflows. Instead of juggling separate prompt spreadsheets, ad agencies, script tools, and file folders, creators and businesses get one cohesive ecosystem combining production-tested AI prompts, real AI creator tools, and full-service business video advertising.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-5">
            <Smartphone className="h-6 w-6 text-violet-400" />
            <h3 className="mt-3 font-bold">Mobile-First Studio</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Designed for effortless navigation in our Android App with fast access to every tool and order.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-5">
            <Layers className="h-6 w-6 text-blue-400" />
            <h3 className="mt-3 font-bold">Unified Account &amp; Cloud</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Sign in once across web and Android. Orders, prompts, projects, and notifications stay synchronized.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-5">
            <Shield className="h-6 w-6 text-emerald-400" />
            <h3 className="mt-3 font-bold">Free Launch Access</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Zero forced subscriptions or paywalls at launch. All core creator tools are open inside the Android App.
            </p>
          </div>
        </div>

        {/* Founder & Direct Contact */}
        <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-black/20 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Founder &amp; Direct Studio Contact
          </p>
          <p className="mt-1.5 text-base font-bold">Senura Milshan</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <a
              href="https://wa.me/94712480526"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-2 hover:border-[var(--border-strong)]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              Business WhatsApp: 0712480526
            </a>
            <a
              href="https://wa.me/94789991752"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-2 hover:border-[var(--border-strong)]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-blue-400" />
              Private WhatsApp: 0789991752
            </a>
            <a
              href="mailto:senuradigital@gmail.com"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-2 hover:border-[var(--border-strong)]"
            >
              <Mail className="h-3.5 w-3.5 text-violet-400" />
              senuradigital@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/services" className="avm-gradient-btn rounded-2xl px-5 py-3 text-sm font-semibold">
            Explore Services
          </Link>
          <Link
            href="/download-app"
            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Get the Android App
          </Link>
        </div>
      </div>
    </div>
  );
}
