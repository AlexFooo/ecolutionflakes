import type { Metadata } from 'next';
import SiteLayout from '@/components/SiteLayout';
import { getSettings } from '@/lib/content';
import { SITE_LOCALE, domainOf } from '@/lib/i18n';
import './globals.css';

const settings = getSettings(SITE_LOCALE);

export const metadata: Metadata = {
  metadataBase: new URL(domainOf(SITE_LOCALE)),
  title: { default: settings.siteName, template: '%s' },
  description: settings.defaultDescription,
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang={SITE_LOCALE}>{children}</SiteLayout>;
}
