import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://aivideomastery.com';
  const routes = [
    '',
    '/about',
    '/services',
    '/services/video-ads',
    '/services/voice-over',
    '/services/thumbnail-design',
    '/prompts',
    '/tools',
    '/portfolio',
    '/tutorials',
    '/blog',
    '/contact',
    '/download-app',
    '/login',
    '/register',
    '/privacy-policy',
    '/terms',
  ];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
