import Link from 'next/link';
import type { Settings } from '@/lib/content';
import { asset } from '@/lib/content-client';
import { localize, type Locale } from '@/lib/i18n';

function FooterLink({ label, url, lang }: { label: string; url: string; lang: Locale }) {
  return /^https?:/.test(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <Link href={localize(lang, url)}>{label}</Link>
  );
}

export default function Footer({ settings, lang }: { settings: Settings; lang: Locale }) {
  return (
    <footer>
      <div className="container-fluid">
        <div className="container">
          <div className="row top-r">
            <div className="col-lg-3">
              <div className="logo">
                <img src={asset(settings.footerLogo)} alt={settings.siteName} style={{ display: 'block' }} />
              </div>
            </div>
            {[settings.footerColumn1, settings.footerColumn2].map((col, i) => (
              <div className="col-lg-3" key={i}>
                <div className="bottom-navigation">
                  <ul>
                    {col.map((l) => (
                      <li key={l.label} className={l.big ? 'big' : undefined}>
                        <FooterLink {...l} lang={lang} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
            <div className="col-lg-3">
              <div className="top-cont">
                <a className="phone" href={`tel:${settings.phoneHref}`}>
                  {settings.phone}
                </a>
                <br />
                <span className="adress">
                  {settings.address} <br />
                  <br />
                  <a href={`mailto:${settings.email}`}> {settings.email}</a>
                </span>
              </div>
            </div>
          </div>
          <div className="row bottom-r">
            <div className="col-md-6">
              <span className="white">
                {settings.copyright}, {new Date().getFullYear()}
              </span>
            </div>
            <div className="col-md-6"></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
