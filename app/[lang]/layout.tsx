import type { Metadata } from 'next';
import SiteLayout from '@/components/SiteLayout';
import { getSettings, getSite } from '@/lib/content';
import { PREFIXED_LOCALES, type Locale } from '@/lib/i18n';
import '../globals.css';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const settings = getSettings((await params).lang as Locale);
  return {
    metadataBase: new URL(getSite().siteUrl),
    title: { default: settings.siteName, template: '%s' },
    description: settings.defaultDescription,
    icons: { icon: '/favicon.ico' },
  };
}

export default async function RootLayout({ children, params }: Props) {
  return <SiteLayout lang={(await params).lang as Locale}>{children}</SiteLayout>;
}
