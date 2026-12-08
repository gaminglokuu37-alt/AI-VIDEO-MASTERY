import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/providers/AppProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'AI VIDEO MASTERY — Create Better. Create Smarter.',
    template: '%s | AI VIDEO MASTERY',
  },
  description:
    'All-in-One AI Video Creation, Master Prompt Marketplace, Business Video Advertising Services, and Creative Creator Tools across Web and Android.',
  keywords: [
    'AI Video Creation',
    'AI Video Mastery',
    'Google Flow Veo Prompts',
    'Business Video Ads',
    'AI Creator Tools',
    'Prompt Marketplace',
  ],
  openGraph: {
    title: 'AI VIDEO MASTERY — Create Better. Create Smarter.',
    description:
      'AI Video Creation, Digital Prompts, Business Video Advertising Services, and Creative Tools.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}>
        <AppProvider>
          <SiteHeader />
          <div className="lg:pl-16">
            <main className="min-h-[82vh]">{children}</main>
            <SiteFooter />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
