'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Settings } from '@/lib/content';
import { asset } from '@/lib/content-client';

export default function Header({ settings }: { settings: Settings }) {
  const lineRef = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  const [open, setOpen] = useState(false);
  const [navTop, setNavTop] = useState(0);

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
          {settings.languages.map((l) => (
            <a key={l.label} href={l.url} className={`lang-item${l.active ? ' active' : ''}`}>
              {l.label}
            </a>
          ))}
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
                    <div className="parent" key={item.url}>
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
                          <Link key={c.url} href={c.url} onClick={() => setOpen(false)}>
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div key={item.url}>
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
