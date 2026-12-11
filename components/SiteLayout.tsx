import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSettings } from '@/lib/content';
import { HTML_LANG, type Locale } from '@/lib/i18n';

/** Root <html> shell for one language (used by both root layouts). */
export default function SiteLayout({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const settings = getSettings(lang);
  return (
    <html lang={HTML_LANG[lang]}>
      <head>
        {/* Original site stylesheets, served as-is from /public/css */}
        <link rel="stylesheet" href="/css/bootstrap.css" />
        <link rel="stylesheet" href="/css/colors.css" />
        <link rel="stylesheet" href="/css/styles.css" />
      </head>
      <body>
        <Header settings={settings} lang={lang} />
        <br />
        {children}
        <br />
        <Footer settings={settings} lang={lang} />
      </body>
    </html>
  );
}
