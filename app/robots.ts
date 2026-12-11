import type { MetadataRoute } from 'next';
import { SITE_LOCALE, domainOf } from '@/lib/i18n';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/admin/' }],
    sitemap: `${domainOf(SITE_LOCALE)}/sitemap.xml`,
  };
}
