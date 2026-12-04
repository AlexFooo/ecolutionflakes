import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const CONTENT = path.join(process.cwd(), 'content');

export type Link = { label: string; url: string };
export type MenuItem = Link & { children?: Link[] };

export type Settings = {
  siteName: string;
  siteUrl: string;
  defaultDescription: string;
  logo: string;
  footerLogo: string;
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  copyright: string;
  privacyUrl: string;
  yandexMapSrc: string;
  languages: (Link & { active: boolean })[];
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
};

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  image: string;
  excerpt: string;
  order: number;
  html: string;
};

export function getSettings(): Settings {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, 'settings.json'), 'utf8'));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getPage<T = any>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, 'pages', `${name}.json`), 'utf8'));
}

export function md(src: string | undefined): string {
  return src ? (marked.parse(src, { async: false }) as string) : '';
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? '').slice(0, 10);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function getAllNews(): NewsItem[] {
  const dir = path.join(CONTENT, 'news');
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
        html: md(content),
      };
    })
    .sort((a, b) => (a.date === b.date ? b.order - a.order : b.date.localeCompare(a.date)));
}

export function getNews(slug: string): NewsItem | undefined {
  return getAllNews().find((n) => n.slug === slug);
}

export { asset } from './content-client';
