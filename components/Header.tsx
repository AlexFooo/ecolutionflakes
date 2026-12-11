'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Settings } from '@/lib/content';
import { asset } from '@/lib/content-client';
import { GLOBAL_LOCALE, LOCALES, LOCALE_LABELS, switchUrl, type Locale } from '@/lib/i18n';

/** Language bar. Russian site: "RU" + "GLOBAL SITE" link (as on ecolution.by). Global sites: every language. */
function LangBar({ lang, path, globalLabel }: { lang: Locale; path: string; globalLabel: string }) {
  if (lang === 'ru') {
    return (
      <>
        <span className="lang-item active">{LOCALE_LABELS.ru}</span>
        <a href={switchUrl(path, GLOBAL_LOCALE)} hrefLang={GLOBAL_LOCALE} className="lang-item lang-global">
          {globalLabel}
        </a>
      </>
    );
  }
  return (
    <>
      {LOCALES.map((l) =>
        l === lang ? (
          <span key={l} className="lang-item active">
            {LOCALE_LABELS[l]}
          </span>
        ) : (
          <a key={l} href={switchUrl(path, l)} hrefLang={l} className="lang-item">
            {LOCALE_LABELS[l]}
          </a>
        ),
      )}
    </>
  );
}

export default function Header({ settings, lang }: { settings: Settings; lang: Locale }) {
  const lineRef = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  const [open, setOpen] = useState(false);
  const [navTop, setNavTop] = useState(0);
  const path = usePathname() || '/';

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    const start = el.getBoundingClientRect().top + window.scrollY;
    const onScroll = () => {
      setOpen(false);
      setFixed(window.scrollY > start);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!open && lineRef.current) setNavTop(lineRef.current.offsetHeight + 1);
    setOpen(!open);
  };

  return (
    <div>
      <div className="lang-line">
        <div className="container">
          <LangBar lang={lang} path={path} globalLabel={settings.ui.globalSite || 'GLOBAL SITE'} />
        </div>
      </div>
      <div ref={lineRef} className={`container-fluid fix-line${fixed ? ' fixed' : ''}`}>
        <div className="container">
          <div className="row">
            <div className="col-xl-3 col-lg-2 col-sm-3 col-9 col-xs-12 order-1 order-sm-1 order-md-1 order-lg-1">
              <div className="logo">
                <Link href="/">
                  <img src={asset(settings.logo)} alt={settings.siteName} style={{ display: 'block' }} />
                </Link>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-sm-12 col-3 order-2 order-sm-3 order-md-3 order-lg-2 xs-nopad">
              <div className={`mobile-opener d-sm-none${open ? ' opened' : ''}`} onClick={toggle}>
                <hr />
                <hr />
                <hr />
              </div>
              <nav
                className={`navigation d-none d-sm-flex${open ? ' opened' : ''}`}
                style={open ? { top: navTop } : undefined}
              >
                {settings.menu.map((item) =>
                  item.children && item.children.length ? (
                    <div className="parent" key={item.label}>
                      |&nbsp;
                      <Link
                        className="level_1"
                        href={item.url}
                        onClick={(e) => {
                          if (window.innerWidth < 576) e.preventDefault();
                        }}
                      >
                        {item.label}
                      </Link>
                      <div className="hidden-menu">
                        {item.children.map((c) => (
                          <Link key={c.label} href={c.url} onClick={() => setOpen(false)}>
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div key={item.label}>
                      |&nbsp;
                      <Link href={item.url} onClick={() => setOpen(false)}>
                        {item.label}
                      </Link>
                    </div>
                  ),
                )}
              </nav>
            </div>
            <div className="col-xl-3 col-lg-4 col-sm-9 col-12 order-3 order-sm-2 order-md-2 order-lg-3 d-none d-sm-block">
              <div className="top-cont">
                <a className="phone" href={`tel:${settings.phoneHref}`}>
                  {settings.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
