// Language setup shared by server and client code.
export const LOCALES = ['ru', 'zh', 'es', 'de', 'en'] as const; // order of the language bar (rendered right-to-left by CSS float)
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ru';
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, 'ru'>[];

export const LOCALE_LABELS: Record<Locale, string> = { ru: 'RU', zh: '中文', es: 'ES', de: 'DE', en: 'EN' };
export const HTML_LANG: Record<Locale, string> = { ru: 'ru', zh: 'zh-CN', es: 'es', de: 'de', en: 'en' };

/** Pages that exist only in some languages (all others exist in every language). */
export const PAGE_LOCALES: Record<string, Locale[]> = {
  '/about/': ['ru', 'en'],
  '/politics/': ['ru', 'en'],
};

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

export const prefix = (lang: Locale) => (lang === DEFAULT_LOCALE ? '' : `/${lang}`);

const FILE_RE = /\.(jpe?g|png|gif|webp|svg|pdf|jfif|docx?|xlsx?|mp4|xml|txt|ico)$/i;
const LOCALE_PREFIX_RE = new RegExp(`^/(${PREFIXED_LOCALES.join('|')})(/|$)`);

/** Turns a site path from content ("/contacts/") into the path for a language ("/de/contacts/"). */
export function localize(lang: Locale, url: string): string {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return url; // external, mailto:, tel:, #
  if (FILE_RE.test(url.split(/[?#]/)[0])) return url; // files are shared by all languages
  if (LOCALE_PREFIX_RE.test(url)) return url; // already points to a specific language
  if (/^\/(admin|media|uploads|assets|css|upload)\//.test(url)) return url;
  return prefix(lang) + url;
}

/** Splits "/de/news/x/" into { lang: 'de', path: '/news/x/' }. */
export function splitPath(pathname: string): { lang: Locale; path: string } {
  const m = pathname.match(LOCALE_PREFIX_RE);
  if (m) return { lang: m[1] as Locale, path: pathname.slice(m[1].length + 1) || '/' };
  return { lang: DEFAULT_LOCALE, path: pathname || '/' };
}

/** Where the language switcher should send a visitor who is on `path` and picks `target`. */
export function switchPath(path: string, target: Locale): string {
  let p = path.endsWith('/') ? path : `${path}/`;
  if (/^\/news\/[^/]+\/$/.test(p)) p = '/news/'; // news articles differ per language
  const only = PAGE_LOCALES[p];
  if (only && !only.includes(target)) p = p === '/about/' ? '/about/o-nas/' : '/';
  return prefix(target) + p;
}
