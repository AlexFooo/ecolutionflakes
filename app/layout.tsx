import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSettings } from '@/lib/content';
import './globals.css';

const settings = getSettings();

export const metadata: Metadata = {
  metadataBase: new URL(settings.siteUrl),
  title: { default: settings.siteName, template: '%s' },
  description: settings.defaultDescription,
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        {/* Original site stylesheets, served as-is from /public/css */}
        <link rel="stylesheet" href="/css/bootstrap.css" />
        <link rel="stylesheet" href="/css/colors.css" />
        <link rel="stylesheet" href="/css/styles.css" />
      </head>
      <body>
        <Header settings={settings} />
        <br />
        {children}
        <br />
        <Footer settings={settings} />
      </body>
    </html>
  );
}
