import type { MetadataRoute } from 'next';
import { getAllNews } from '@/lib/content';
import { HTML_LANG, LOCALES, PAGE_LOCALES, SITE_LOCALE, domainOf, hasPage } from '@/lib/i18n';

export const dynamic = 'force-static';

const PAGES = ['/', '/about/', '/about/o-nas/', '/about/partners/', '/about/vacancy/', '/catalog/', '/sert/', '/news/', '/files/', '/contacts/', '/politics/'];

/** Sitemap of this language's domain, with hreflang links to the same pages on the other language domains. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = domainOf(SITE_LOCALE);
  const pages: MetadataRoute.Sitemap = PAGES.filter((p) => hasPage(SITE_LOCALE, p)).map((p) => ({
    url: base + p,
    changeFrequency: 'monthly',
    priority: p === '/' ? 1 : 0.9,
    alternates: {
      languages: Object.fromEntries((PAGE_LOCALES[p] ?? LOCALES).map((l) => [HTML_LANG[l], domainOf(l) + p])),
    },
  }));
  const news: MetadataRoute.Sitemap = getAllNews(SITE_LOCALE).map((n) => ({
    url: `${base}/news/${n.slug}/`,
    lastModified: n.date,
    priority: 0.8,
  }));
  return [...pages, ...news];
}
