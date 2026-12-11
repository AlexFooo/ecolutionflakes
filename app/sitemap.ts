import type { MetadataRoute } from 'next';
import { getAllNews, getSite } from '@/lib/content';
import { HTML_LANG, LOCALES, PAGE_LOCALES, prefix } from '@/lib/i18n';

export const dynamic = 'force-static';

const PAGES = ['/', '/about/', '/about/o-nas/', '/about/partners/', '/about/vacancy/', '/catalog/', '/sert/', '/news/', '/files/', '/contacts/', '/politics/'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSite().siteUrl.replace(/\/$/, '');
  const out: MetadataRoute.Sitemap = [];
  for (const p of PAGES) {
    const langs = PAGE_LOCALES[p] ?? LOCALES;
    const languages = Object.fromEntries(langs.map((l) => [HTML_LANG[l], base + prefix(l) + p]));
    for (const l of langs) {
      out.push({ url: base + prefix(l) + p, changeFrequency: 'monthly', priority: p === '/' ? 1 : 0.9, alternates: { languages } });
    }
  }
  for (const l of LOCALES) {
    for (const n of getAllNews(l)) out.push({ url: `${base}${prefix(l)}/news/${n.slug}/`, lastModified: n.date, priority: 0.8 });
  }
  return out;
}
