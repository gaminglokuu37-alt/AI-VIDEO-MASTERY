import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="avm-surface rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold">Terms and Conditions</h1>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Effective Date: Launch Edition 2026</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            By accessing AI VIDEO MASTERY on the web or via our official Android APK application, you agree to use our AI prompt marketplace, creator tools, and business advertising services responsibly and in compliance with applicable copyright laws.
          </p>
          <p>
            Core Android App creator features are provided free at launch without mandatory subscriptions. Custom business video advertisement and creative service orders follow the quotation, revision, and delivery milestones tracked in your Customer Dashboard.
          </p>
          <p>
            Platform feature availability between Web and Android App is enforced server-side and may be updated by platform administrators.
          </p>
        </div>
      </div>
    </div>
  );
}
