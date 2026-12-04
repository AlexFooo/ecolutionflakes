import type { MetadataRoute } from 'next';
import { getAllNews, getSettings } from '@/lib/content';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSettings().siteUrl.replace(/\/$/, '');
  const pages = ['/', '/about/o-nas/', '/about/partners/', '/about/vacancy/', '/catalog/', '/sert/', '/news/', '/files/', '/contacts/'];
  return [
    ...pages.map((p) => ({ url: base + p, changeFrequency: 'monthly' as const, priority: p === '/' ? 1 : 0.9 })),
    ...getAllNews().map((n) => ({ url: `${base}/news/${n.slug}/`, lastModified: n.date, priority: 0.8 })),
  ];
}
