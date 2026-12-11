// Language setup. Each language is built as a separate site for its own domain:
//   NEXT_PUBLIC_SITE_LOCALE=ru → ecolution.by, en → ecolutionflakes.com, de/es/zh → subdomains (see content/site.json).
import site from '@/content/site.json';

export const LOCALES = ['ru', 'zh', 'es', 'de', 'en'] as const; // order of the language bar (rendered right-to-left by CSS float)
export type Locale = (typeof LOCALES)[number];

export const isLocale = (v: string | undefined): v is Locale => !!v && (LOCALES as readonly string[]).includes(v);

const envLocale = process.env.NEXT_PUBLIC_SITE_LOCALE;
/** The language this build is for. */
export const SITE_LOCALE: Locale = isLocale(envLocale) ? envLocale : 'ru';

export const LOCALE_LABELS: Record<Locale, string> = { ru: 'RU', zh: '中文', es: 'ES', de: 'DE', en: 'EN' };
export const HTML_LANG: Record<Locale, string> = { ru: 'ru', zh: 'zh-CN', es: 'es', de: 'de', en: 'en' };

/** Domain of every language site, without trailing slash. */
export const DOMAINS = site.domains as Record<Locale, string>;
export const domainOf = (lang: Locale) => DOMAINS[lang].replace(/\/$/, '');

/** The Russian site links only to the "global" (English) site; the global sites list every language. */
export const GLOBAL_LOCALE: Locale = 'en';

/** Pages that exist only in some languages (all others exist in every language). */
export const PAGE_LOCALES: Record<string, Locale[]> = {
  '/about/': ['ru', 'en'],
  '/politics/': ['ru', 'en'],
};
export const hasPage = (lang: Locale, path: string) => (PAGE_LOCALES[path] ?? LOCALES).includes(lang);

/** Full URL of `path` on another language's site (news articles and missing pages fall back sensibly). */
export function switchUrl(path: string, target: Locale): string {
  let p = path.endsWith('/') ? path : `${path}/`;
  if (/^\/news\/[^/]+\/$/.test(p)) p = '/news/'; // news articles differ per language
  if (!hasPage(target, p)) p = p === '/about/' ? '/about/o-nas/' : '/';
  return domainOf(target) + p;
}
