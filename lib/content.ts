import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import type { Metadata } from 'next';
import { HTML_LANG, LOCALES, PAGE_LOCALES, localize, prefix, type Locale } from './i18n';

const CONTENT = path.join(process.cwd(), 'content');

export type Link = { label: string; url: string };
export type MenuItem = Link & { children?: Link[] };

export type Settings = {
  siteName: string;
  defaultDescription: string;
  logo: string;
  footerLogo: string;
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  copyright: string;
  yandexMapSrc: string;
  menu: MenuItem[];
  footerColumn1: (Link & { big: boolean })[];
  footerColumn2: (Link & { big: boolean })[];
  form: {
    title: string;
    subtitle: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    emailPlaceholder: string;
    commentPlaceholder: string;
    requiredNote: string;
    submitLabel: string;
    successMessage: string;
  };
  ui: { aboutCrumb: string; newsTitle: string; backToList: string };
};

export type Site = { siteUrl: string };

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  image: string;
  excerpt: string;
  order: number;
  html: string;
};

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));

export function getSite(): Site {
  return readJson(path.join(CONTENT, 'site.json'));
}

export function getSettings(lang: Locale): Settings {
  return readJson(path.join(CONTENT, lang, 'settings.json'));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getPage<T = any>(lang: Locale, name: string): T | null {
  const file = path.join(CONTENT, lang, 'pages', `${name}.json`);
  return fs.existsSync(file) ? readJson(file) : null;
}

/** Markdown → HTML, with site links localized and YouTube iframes made responsive. */
export function md(lang: Locale, src: string | undefined): string {
  if (!src) return '';
  const html = marked.parse(src, { async: false }) as string;
  return localizeHtml(lang, html).replace(
    /<iframe([^>]*)><\/iframe>/g,
    (_, attrs: string) =>
      `<div class="video-box"><iframe${attrs.replace(/\s(width|height)="[^"]*"/g, '')}></iframe></div>`,
  );
}

export function localizeHtml(lang: Locale, html: string): string {
  return html.replace(/href="(\/[^"]*)"/g, (_, url: string) => `href="${localize(lang, url)}"`);
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? '').slice(0, 10);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function getAllNews(lang: Locale): NewsItem[] {
  const dir = path.join(CONTENT, lang, 'news');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        slug: file.replace(/\.md$/, ''),
        title: data.title ?? '',
        date: toIsoDate(data.date),
        image: data.image ?? '',
        excerpt: data.excerpt ?? '',
        order: Number(data.order ?? 0),
        html: md(lang, content),
      };
    })
    .sort((a, b) => (a.date === b.date ? b.order - a.order : b.date.localeCompare(a.date)));
}

export function getNews(lang: Locale, slug: string): NewsItem | undefined {
  return getAllNews(lang).find((n) => n.slug === slug);
}

/** Title/description + canonical + hreflang alternates for a page path like "/catalog/". */
export function pageMeta(
  lang: Locale,
  pagePath: string,
  title?: string,
  description?: string,
  { alternates = true }: { alternates?: boolean } = {},
): Metadata {
  const langs = PAGE_LOCALES[pagePath] ?? LOCALES;
  const languages: Record<string, string> = {};
  if (alternates) for (const l of langs) languages[HTML_LANG[l]] = prefix(l) + pagePath;
  if (alternates && langs.includes('ru')) languages['x-default'] = pagePath;
  return {
    title,
    description: description || undefined,
    alternates: { canonical: prefix(lang) + pagePath, languages: alternates ? languages : undefined },
    openGraph: { title, description: description || undefined, locale: HTML_LANG[lang] },
  };
}

export { asset } from './content-client';
