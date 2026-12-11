import type { Metadata } from 'next';
import SiteLayout from '@/components/SiteLayout';
import { getSettings, getSite } from '@/lib/content';
import '../globals.css';

const settings = getSettings('ru');

export const metadata: Metadata = {
  metadataBase: new URL(getSite().siteUrl),
  title: { default: settings.siteName, template: '%s' },
  description: settings.defaultDescription,
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="ru">{children}</SiteLayout>;
}
