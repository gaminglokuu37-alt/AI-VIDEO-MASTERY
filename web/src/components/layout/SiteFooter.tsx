import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/images/logo.svg" alt="AI Video Mastery" className="h-9 w-9 rounded-xl" />
              <div>
                <p className="text-sm font-extrabold tracking-tight">AI VIDEO MASTERY</p>
                <p className="text-xs text-[var(--text-muted)]">Create Better. Create Smarter.</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              All-in-One AI Video Creation, Master Prompts, Business Video Advertising Services, and Creative Tools — unified across Web and Android.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/services" className="hover:text-[var(--text-primary)]">Explore Services</Link></li>
              <li><Link href="/prompts" className="hover:text-[var(--text-primary)]">Prompt Marketplace</Link></li>
              <li><Link href="/tools" className="hover:text-[var(--text-primary)]">Free Tools Preview</Link></li>
              <li><Link href="/download-app" className="hover:text-[var(--text-primary)]">Download Android App</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Services &amp; Studio</h4>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/services/video-ads" className="hover:text-[var(--text-primary)]">Video Ad Services</Link></li>
              <li><Link href="/services/voice-over" className="hover:text-[var(--text-primary)]">Voice-over Services</Link></li>
              <li><Link href="/services/thumbnail-design" className="hover:text-[var(--text-primary)]">Thumbnail Design</Link></li>
              <li><Link href="/portfolio" className="hover:text-[var(--text-primary)]">Portfolio</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Resources &amp; Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/tutorials" className="hover:text-[var(--text-primary)]">Tutorials</Link></li>
              <li><Link href="/blog" className="hover:text-[var(--text-primary)]">Blog</Link></li>
              <li><Link href="/about" className="hover:text-[var(--text-primary)]">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--text-primary)]">Contact Support</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--text-primary)]">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} AI VIDEO MASTERY. All rights reserved.</p>
          <p>Launch Edition: Core Android Creator Tools Free • No Subscription Required</p>
        </div>
      </div>
    </footer>
  );
}
