import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="avm-surface rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Effective Date: Launch Edition 2026</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            AI VIDEO MASTERY respects your privacy. We collect only the account details, service order briefs, and uploaded brand assets (such as logos and reference images) strictly required to deliver your creative services and synchronize your workspace between our website and Android application.
          </p>
          <p>
            Authentication sessions use secure HTTP-only cookies on the web and bearer tokens inside the Android application. We never expose private API keys or service-role credentials in client-side code.
          </p>
          <p>
            Uploaded project files and deliverables are stored securely with per-user access control. You may request profile updates or account deletion at any time through our Contact Support page.
          </p>
        </div>
      </div>
    </div>
  );
}
