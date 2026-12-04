import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/content';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const base = getSettings().siteUrl.replace(/\/$/, '');
  return { rules: [{ userAgent: '*', allow: '/', disallow: '/admin/' }], sitemap: `${base}/sitemap.xml` };
}
