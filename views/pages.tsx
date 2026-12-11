// Page views shared by the Russian (root) routes and the prefixed /de, /en, /es, /zh routes.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Slider from '@/components/Slider';
import ContactForm from '@/components/ContactForm';
import YandexMap from '@/components/YandexMap';
import Html from '@/components/Html';
import PageHeader, { type Crumb } from '@/components/PageHeader';
import Certificates from '@/components/Certificates';
import { asset, formatDate, getAllNews, getNews, getPage, getSettings, md, pageMeta } from '@/lib/content';
import { PAGE_LOCALES, localize, prefix, type Locale } from '@/lib/i18n';

type P = { lang: Locale };

function aboutCrumb(lang: Locale): Crumb {
  const url = PAGE_LOCALES['/about/'].includes(lang) ? '/about/' : '/about/o-nas/';
  return { label: getSettings(lang).ui.aboutCrumb, url };
}

function load(lang: Locale, name: string) {
  const page = getPage(lang, name);
  if (!page) notFound();
  return page;
}

/** Metadata for a JSON page; `name` = content file, `path` = URL path without language prefix. */
export function metaFor(lang: Locale, name: string, path: string) {
  const page = getPage(lang, name);
  return page ? pageMeta(lang, path, page.seoTitle || page.title, page.seoDescription) : {};
}

// ------------------------------------------------------------------ Home
type Industry = { title: string; image: string; big: boolean };

export function HomeView({ lang }: P) {
  const page = load(lang, 'home');
  const settings = getSettings(lang);
  const steps: { text: string }[] = page.steps;
  const numbered = steps.map((s, i) => ({ ...s, n: i + 1 }));

  return (
    <>
      <Slider slides={page.slides} />

      <div className="container main_one">
        <h1>{page.title}</h1>
        <div className="row">
          <div className="col-md-4 image-wr">
            <div className="petal">
              <img src={asset(page.introImage)} alt={page.title} />
            </div>
          </div>
          <Html className="col-md-8 " html={md(lang, page.intro)} />
        </div>
        <br />
        <br />
      </div>

      <div className="container">
        <br />
        <p className="quote">{page.quote}</p>
        <br />
      </div>

      <div className="container-fluid frey-chapter">
        <div className="container">
          <div className="row">
            {numbered
              .filter((s) => s.n % 2 === 1)
              .map((s) => (
                <div className="col-md-4 wnum" key={s.n}>
                  {s.n}. {s.text}
                </div>
              ))}
          </div>
          <img src={asset(page.stepsImage)} className="bigimg" alt="" />
          <div className="row">
            {numbered
              .filter((s) => s.n % 2 === 0)
              .map((s) => (
                <div className="col-md-4 wnum right" key={s.n}>
                  {s.n}. {s.text}
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="container-fluid frey-chapter mobile-frey">
        <div className="container">
          <div className="row">
            {numbered.map((s) => (
              <div className={`col-md-4 wnum${s.n % 2 ? '' : ' right'}`} key={s.n}>
                {s.n}. {s.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container">
        <h2 className="line">{page.industriesTitle}</h2>
        <div className="row line-prod">
          {(page.industries as Industry[]).map((it) => (
            <div className={`elem${it.big ? ' big' : ''}`} key={it.title}>
              <div className="img-box">
                <img src={asset(it.image)} alt={it.title} />
              </div>
              {/* As on the original: large tiles plain, small tiles bold */}
              {it.big ? (
                <span style={{ color: '#007236' }}>{it.title}</span>
              ) : (
                <b>
                  <span style={{ color: '#007236' }}>{it.title}</span>
                </b>
              )}
            </div>
          ))}
        </div>
        <br />
        <hr />
      </div>

      <div className="container wth-map">
        <h2>{page.deliveryTitle}</h2>
        <p className="quote">{page.deliveryText}</p>
        <img src={asset(page.deliveryImage)} alt={page.deliveryTitle} />
      </div>

      <ContactForm form={settings.form} lang={lang} />
      <YandexMap src={settings.yandexMapSrc} />
    </>
  );
}

// ------------------------------------------------------------------ Simple text pages
/** Pages that are just a title + markdown body: about (o-nas), company (/about/), vacancy, privacy. */
export function TextView({ lang, name, crumbs }: P & { name: string; crumbs: 'about' | 'none' }) {
  const page = load(lang, name);
  const trail: Crumb[] = crumbs === 'about' ? [aboutCrumb(lang), { label: page.title }] : [{ label: page.title }];
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={trail} />
      <Html className="container" html={md(lang, page.body)} />
      <br />
    </>
  );
}

// ------------------------------------------------------------------ Partners
type Partner = { name: string; country: string; logo: string };

export function PartnersView({ lang }: P) {
  const page = load(lang, 'partners');
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={[aboutCrumb(lang), { label: page.title }]} />
      <div className="container">
        <p className="quote">{page.quote}</p>
        <div className="row">
          {(page.partners as Partner[]).map((p) => (
            <div className="col-md-3 col-6 part" key={p.name}>
              <div
                className="picboxox"
                style={{ background: `url("${asset(p.logo)}") no-repeat center center`, backgroundSize: 'contain' }}
              />
              <div className="name">{p.name}</div>
              <div className="country">{p.country}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ------------------------------------------------------------------ Certificates
export function CertificatesView({ lang, underAbout }: P & { underAbout?: boolean }) {
  const page = load(lang, 'certificates');
  const trail: Crumb[] = underAbout ? [aboutCrumb(lang), { label: page.title }] : [{ label: page.title }];
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={trail} />
      <Certificates quote={page.quote} openLabel={page.openLabel} items={page.certificates} />
    </>
  );
}

// ------------------------------------------------------------------ Catalog
export function CatalogView({ lang }: P) {
  const page = load(lang, 'catalog');
  const greenList = (src: string) => md(lang, src).replace(/<ul>/g, '<ul class="green-b">');
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={[{ label: page.breadcrumb || page.title }]} />
      <div className="container">
        <Html html={md(lang, page.body)} />
        <p className="quote">&nbsp; {page.specsQuote}</p>
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <Html className="green-box" html={greenList(page.specs)} />
            </div>
            <div className="col-md-6">
              <div className="white-box">
                <div className="tit">{page.packagingTitle}</div>
                <Html html={greenList(page.packaging)} />
              </div>
            </div>
          </div>
          <br />
          <hr />
          <br />
          <p className="quote">{page.bottomQuote}</p>
        </div>
        <br />
      </div>
    </>
  );
}

// ------------------------------------------------------------------ Contacts
export function ContactsView({ lang }: P) {
  const page = load(lang, 'contacts');
  const settings = getSettings(lang);
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={[{ label: page.title }]} />
      <Html className="container contacts-body" html={md(lang, page.body)} />
      <br />
      <YandexMap src={settings.yandexMapSrc} />
    </>
  );
}

// ------------------------------------------------------------------ Downloads
type FileItem = { label: string; file: string; download: boolean };

export function DownloadsView({ lang }: P) {
  const page = load(lang, 'downloads');
  const files: FileItem[] = page.files;
  return (
    <>
      <PageHeader lang={lang} title={page.title} crumbs={[{ label: page.title }]} />
      <div className="container">
        <div className="row">
          {files.map((f, i) => (
            <div key={f.label} style={{ display: 'contents' }}>
              {i > 0 && (
                <div className="col-12">
                  <br />
                </div>
              )}
              <div className="col-12">
                <a
                  href={f.download ? asset(f.file) : localize(lang, f.file)}
                  download={f.download ? '' : undefined}
                  className="dwnld-file"
                >
                  {f.label}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
      <br />
      <br />
    </>
  );
}

// ------------------------------------------------------------------ News
export function newsListMeta(lang: Locale) {
  const t = getSettings(lang).ui.newsTitle;
  return pageMeta(lang, '/news/', t, t);
}

export function NewsListView({ lang }: P) {
  const news = getAllNews(lang);
  const title = getSettings(lang).ui.newsTitle;
  const base = `${prefix(lang)}/news/`;
  return (
    <>
      <PageHeader lang={lang} title={title} crumbs={[{ label: title }]} />
      <div className="container inner-news-box">
        <div className="row">
          <div className="col-md-12">
            <div className="news-list">
              {news.map((n) => (
                <div className="news-item row" key={n.slug}>
                  <div className="col-12 col-md-4">
                    {n.image && (
                      <Link href={`${base}${n.slug}/`}>
                        <img className="preview_picture" src={asset(n.image)} alt={n.title} style={{ float: 'left' }} />
                      </Link>
                    )}
                  </div>
                  <div className="col-12 col-md-8">
                    <span className="news-date-time">{formatDate(n.date)}</span>
                    <Link href={`${base}${n.slug}/`}>
                      <b>{n.title}</b>
                    </Link>
                    <br />
                    {n.excerpt}
                    <div style={{ clear: 'both' }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function newsMeta(lang: Locale, slug: string) {
  const n = getNews(lang, slug);
  if (!n) return {};
  const meta = pageMeta(lang, `/news/${slug}/`, n.title, n.excerpt, { alternates: false });
  return { ...meta, openGraph: { ...meta.openGraph, images: n.image ? [asset(n.image)] : [] } };
}

export function NewsDetailView({ lang, slug }: P & { slug: string }) {
  const n = getNews(lang, slug);
  if (!n) notFound();
  const ui = getSettings(lang).ui;
  return (
    <>
      <PageHeader lang={lang} title={n.title} crumbs={[{ label: ui.newsTitle, url: '/news/' }, { label: n.title }]} />
      <div className="container inner-news-box">
        <div className="row">
          <div className="col-md-12">
            <div className="news-detail inner-detail-news">
              {n.image && <img className="detail_picture" src={asset(n.image)} alt={n.title} />}
              <Html className="news-body" html={n.html} />
              <span className="news-date-time">{formatDate(n.date)}</span>
              <div style={{ clear: 'both' }}></div>
              <br />
            </div>
            <p>
              <Link href={`${prefix(lang)}/news/`}>{ui.backToList}</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
