import Link from 'next/link';
import { assetPath } from '@/lib/assets';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-2.5">
            <img src={assetPath('/images/logo.svg')} alt="AI Video Mastery" className="h-7 w-7 rounded-lg" />
            <div>
              <p className="text-xs font-bold tracking-tight">AI VIDEO MASTERY</p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Create Better. Create Smarter. • Founded by Senura Milshan
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                <a href="https://wa.me/94712480526" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">
                  Business WhatsApp: 0712480526
                </a>
                <a href="https://wa.me/94789991752" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">
                  Private WhatsApp: 0789991752
                </a>
                <a href="mailto:senuradigital@gmail.com" className="hover:text-[var(--text-primary)]">
                  senuradigital@gmail.com
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
            <Link href="/services" className="hover:text-[var(--text-primary)]">Services</Link>
            <Link href="/prompts" className="hover:text-[var(--text-primary)]">Prompts</Link>
            <Link href="/tools" className="hover:text-[var(--text-primary)]">AI Studio</Link>
            <Link href="/portfolio" className="hover:text-[var(--text-primary)]">Portfolio</Link>
            <Link href="/tutorials" className="hover:text-[var(--text-primary)]">Tutorials</Link>
            <Link href="/blog" className="hover:text-[var(--text-primary)]">Blog</Link>
            <Link href="/about" className="hover:text-[var(--text-primary)]">About</Link>
            <Link href="/contact" className="hover:text-[var(--text-primary)]">Contact</Link>
            <Link href="/download-app" className="hover:text-[var(--text-primary)]">Android App</Link>
            <Link href="/privacy-policy" className="hover:text-[var(--text-primary)]">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
          </div>
        </div>

        <p className="mt-6 text-[11px] text-[var(--text-muted)]">
          © {new Date().getFullYear()} AI VIDEO MASTERY by Senura Milshan. Free Launch Edition — No Subscription Required.
        </p>
      </div>
    </footer>
  );
}
