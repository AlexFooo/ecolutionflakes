// One-off importer: converts the downloaded Bitrix sites (_source/<lang>/) into content/<lang>/**
// and downloads every asset that is missing in /public or differs from the copy already there.
//
//   node scripts/import-site.mjs ru en de es zh
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';

const SITES = {
  ru: 'https://ecolution.by',
  en: 'https://ecolutionflakes.com',
  de: 'https://de.ecolutionflakes.com',
  es: 'https://es.ecolutionflakes.com',
  zh: 'https://cn.ecolutionflakes.com',
};
const OWN_HOSTS = /^https?:\/\/(www\.)?(ecolution\.by|(de\.|es\.|cn\.)?ecolutionflakes\.com)/i;

const BACK_TO_LIST = { ru: 'Возврат к списку', en: 'Back to list', de: 'Zurück zur Liste', es: 'Volver a la lista', zh: '返回列表' };
const PRIVACY_PAGES = ['ru', 'en']; // only these sites have a privacy policy page
const COMPANY_PAGES = ['ru', 'en']; // only these sites have a real /about/ page

const ROOT = process.cwd();
const SRC = path.join(ROOT, '_source');
const PUBLIC = path.join(ROOT, 'public');
const ASSET_RE = /\.(jpe?g|png|gif|webp|svg|pdf|jfif|docx?|xlsx?|mp4)$/i;

// ------------------------------------------------------------------ helpers
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
td.keep(['iframe', 'sup', 'sub']);
td.addRule('styledSpan', {
  filter: (n) => n.nodeName === 'SPAN' && /font-size/.test(n.getAttribute('style') || ''),
  replacement: (c, n) => `<span style="${n.getAttribute('style')}">${c}</span>`,
});
td.addRule('centeredP', {
  filter: (n) => n.nodeName === 'P' && /text-align:\s*center/.test(n.getAttribute('style') || ''),
  replacement: (c, n) => {
    const inner = n.innerHTML.replace(/<br\s*\/?>\s*$/i, '').trim();
    return inner ? `\n\n<p style="text-align: center;">${inner}</p>\n\n` : '';
  },
});

const clean = (s) =>
  (s ?? '')
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .trim();

const md = (html) =>
  td
    .turndown(html ?? '')
    .replace(/[ \t]+\n/g, '  \n')
    .replace(/(  \n){2,}/g, '\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const sha = (buf) => crypto.createHash('sha1').update(buf).digest('hex');

function load(lang, file) {
  const p = path.join(SRC, lang, file);
  if (!fs.existsSync(p)) return null;
  const html = fs.readFileSync(p, 'utf8');
  if (/Error: 404|Page not found/.test(html.match(/<h1>[^<]*/)?.[0] ?? '')) return null;
  const $ = cheerio.load(html, { decodeEntities: true });
  $('script, link, style').remove();
  return $;
}

function seo($) {
  return {
    seoTitle: clean($('title').text()),
    seoDescription: clean($('meta[name="description"]').attr('content')),
  };
}

/** Main content container that follows the H1/breadcrumb box on inner pages. */
const contentBox = ($) => $('.inner-box').first().nextAll('.container').first();

// ------------------------------------------------------------------ assets
const assetCache = new Map(); // `${lang}|${decodedPath}` -> final public path

async function fetchBuf(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return Buffer.from(await r.arrayBuffer());
}

/** Returns the decoded public path the asset will be served from (downloads it when needed). */
async function asset(lang, raw) {
  if (!raw) return '';
  let p = raw.trim().replace(/^['"]|['"]$/g, '');
  p = p.replace(OWN_HOSTS, '');
  if (!p.startsWith('/') || p.startsWith('//')) return raw;
  let decoded;
  try {
    decoded = decodeURIComponent(p.split('?')[0]);
  } catch {
    decoded = p.split('?')[0];
  }
  const key = `${lang}|${decoded}`;
  if (assetCache.has(key)) return assetCache.get(key);

  const url = SITES[lang] + decoded.split('/').map(encodeURIComponent).join('/');
  let buf;
  try {
    buf = await fetchBuf(url);
  } catch (e) {
    console.warn(`  ! ${lang} asset missing: ${decoded} (${e.message})`);
    assetCache.set(key, decoded);
    return decoded;
  }
  const local = path.join(PUBLIC, decoded);
  let final = decoded;
  if (fs.existsSync(local)) {
    if (sha(fs.readFileSync(local)) !== sha(buf)) {
      final = `/media/${lang}${decoded}`; // same path, different (localized) file
      fs.mkdirSync(path.dirname(path.join(PUBLIC, final)), { recursive: true });
      fs.writeFileSync(path.join(PUBLIC, final), buf);
    }
  } else {
    fs.mkdirSync(path.dirname(local), { recursive: true });
    fs.writeFileSync(local, buf);
  }
  assetCache.set(key, final);
  return final;
}

/** Rewrites links and asset references inside a markdown/HTML string. */
async function fixRefs(lang, text) {
  let out = text.replace(new RegExp(OWN_HOSTS.source + '(?=/)', 'gi'), '');
  const refs = new Set();
  for (const m of out.matchAll(/(?:\]\(|src="|href="|url\()(\/[^)"\s]+)/g)) {
    const p = m[1];
    if (ASSET_RE.test(decodeSafe(p))) refs.add(p);
  }
  for (const p of refs) {
    const finalPath = await asset(lang, p);
    out = out.split(p).join(encodeURI(finalPath));
  }
  return out;
}
const decodeSafe = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

const linkPath = (href) => (href ?? '').replace(new RegExp(OWN_HOSTS.source), '') || '/';

// ------------------------------------------------------------------ extractors
async function settings(lang) {
  const $ = load(lang, 'index.html');
  const raw = fs.readFileSync(path.join(SRC, lang, 'index.html'), 'utf8');
  const nav = $('.navigation').first();
  const menu = [];
  nav.children('div').each((_, d) => {
    const top = $(d).children('a').first();
    const children = $(d)
      .find('.hidden-menu a')
      .map((_, a) => ({ label: clean($(a).text()), url: linkPath($(a).attr('href')) }))
      .get();
    menu.push({ label: clean(top.text()), url: linkPath(top.attr('href')), children });
  });
  const footerCols = $('footer .bottom-navigation ul')
    .map((_, ul) => [
      $(ul)
        .find('li')
        .map((_, li) => {
          const a = $(li).find('a');
          let url = linkPath(a.attr('href'));
          if (/politics/.test(url)) url = PRIVACY_PAGES.includes(lang) ? '/politics/' : 'https://ecolutionflakes.com/politics/';
          return { label: clean(a.text()), url, big: $(li).hasClass('big') };
        })
        .get(),
    ])
    .get();
  const footerAddress = $('footer .adress').clone();
  footerAddress.find('a, p').remove();
  const mapSrc = raw.match(/src="(https:\/\/api-maps\.yandex\.ru[^"]+)"/)?.[1]?.replace(/&amp;/g, '&') ?? '';
  const phoneA = $('.top-cont a.phone').first();
  const success =
    raw.match(/thk wrapper'>([^<]+)</)?.[1]?.trim() ?? '';
  const form = $('.form-block').first();
  return {
    siteName: clean($('.main_one h1').text()),
    siteUrl: 'https://de.ecolutionflakes.com',
    defaultDescription: clean($('meta[name="description"]').attr('content')),
    logo: await asset(lang, $('.logo img').first().attr('src')),
    footerLogo: await asset(lang, $('footer .logo img').first().attr('src')),
    phone: clean(phoneA.text()),
    phoneHref: (phoneA.attr('href') ?? '').replace('tel:', ''),
    email: clean($('footer a[href^="mailto:"]').first().text()),
    address: clean(footerAddress.text()),
    copyright: clean($('footer .white').text()).replace(/,?\s*\d{4}\s*$/, ''),
    yandexMapSrc: mapSrc,
    menu,
    footerColumn1: footerCols[0] ?? [],
    footerColumn2: footerCols[1] ?? [],
    form: {
      title: clean(form.find('.h2').first().text()),
      subtitle: clean(form.find('.subh1').first().text()),
      namePlaceholder: form.find('#name').attr('placeholder') ?? '',
      phonePlaceholder: form.find('#phone').attr('placeholder') ?? '',
      emailPlaceholder: form.find('#mail').attr('placeholder') ?? '',
      commentPlaceholder: form.find('#text').attr('placeholder') ?? '',
      requiredNote: clean(form.find('.simple-box p').text()),
      submitLabel: form.find('.submit').attr('value') ?? '',
      successMessage: success,
    },
    ui: {
      aboutCrumb: '',
      newsTitle: '',
      backToList: BACK_TO_LIST[lang],
    },
  };
}

async function home(lang) {
  const $ = load(lang, 'index.html');
  const slides = [];
  for (const el of $('.owl-main .slide').toArray()) {
    const src = ($(el).attr('style') ?? '').match(/url\(([^)]+)\)/)?.[1];
    if (src) slides.push({ image: await asset(lang, src) });
  }
  const main = $('.main_one');
  const introBox = main.find('.col-md-8').first().clone();
  introBox.find('.go-hide').remove();
  const steps = $('.mobile-frey .wnum')
    .map((_, w) => ({ text: clean($(w).text()).replace(/^\d+\.\s*/, '') }))
    .get();
  const industries = [];
  for (const el of $('.line-prod .elem').toArray()) {
    industries.push({
      title: clean($(el).clone().find('.img-box').remove().end().text()),
      image: await asset(lang, $(el).find('img').attr('src')),
      big: $(el).hasClass('big'),
    });
  }
  const map = $('.wth-map');
  return {
    ...seo($),
    slides,
    title: clean(main.find('h1').text()),
    introImage: await asset(lang, main.find('.petal img').attr('src')),
    intro: await fixRefs(lang, md(introBox.html())),
    quote: clean(main.nextAll('.container').first().find('.quote').text()),
    stepsImage: await asset(lang, $('.bigimg').attr('src')),
    steps,
    industriesTitle: clean($('h2.line').text()),
    industries,
    deliveryTitle: clean(map.find('h2').text()),
    deliveryText: clean(map.find('.quote').text()),
    deliveryImage: await asset(lang, map.find('img').attr('src')),
  };
}

async function bodyPage(lang, file) {
  const $ = load(lang, file);
  if (!$) return null;
  const box = contentBox($);
  box.find('.ymaps').remove();
  return { ...seo($), title: clean($('.inner-box h1').text()), body: await fixRefs(lang, md(box.html())) };
}

function crumbs($) {
  return $('.bx-breadcrumb-item')
    .map((_, i) => clean($(i).text()))
    .get();
}

async function partners(lang) {
  const $ = load(lang, 'about_partners.html');
  const box = contentBox($);
  const list = [];
  for (const el of box.find('.part').toArray()) {
    const logo = ($(el).find('.picboxox').attr('style') ?? '').match(/url\(([^)]+)\)/)?.[1];
    list.push({
      name: clean($(el).find('.name').text()),
      country: clean($(el).find('.country').text()),
      logo: await asset(lang, logo),
    });
  }
  return { ...seo($), title: clean($('.inner-box h1').text()), quote: clean(box.find('.quote').first().text()), partners: list };
}

async function catalog(lang) {
  const $ = load(lang, 'catalog.html');
  const box = contentBox($);
  const quotes = box.find('p.quote');
  // body = everything before the first quote
  const bodyHtml = [];
  for (const n of box.contents().toArray()) {
    if ($(n).is('p.quote') || $(n).find('p.quote').length) break;
    bodyHtml.push($.html(n));
  }
  const ulMd = (ul) => md($.html(ul)).replace(/^-\s+/gm, '- ');
  return {
    ...seo($),
    title: clean($('.inner-box h1').text()),
    breadcrumb: crumbs($).at(-1) ?? '',
    body: await fixRefs(lang, md(bodyHtml.join(''))),
    specsQuote: clean(quotes.eq(0).text()),
    specs: ulMd(box.find('.green-box ul').first()),
    packagingTitle: clean(box.find('.white-box .tit').text()),
    packaging: ulMd(box.find('.white-box ul').first()),
    bottomQuote: clean(quotes.eq(1).text()),
  };
}

async function certificates(lang) {
  const $ = load(lang, 'sert.html');
  const box = contentBox($);
  const items = [];
  let openLabel = '';
  for (const tr of box.find('table tr').toArray()) {
    const tds = $(tr).find('td');
    const img = tds.eq(0).find('img');
    const td2 = tds.eq(1).clone();
    const link = td2.find('a').last();
    openLabel ||= clean(link.text());
    const file = link.attr('href');
    const name = clean(td2.find('b').first().text());
    link.remove();
    td2.find('b').first().remove();
    items.push({
      name,
      description: clean(td2.text()),
      image: await asset(lang, img.attr('src')),
      imageWidth: Number(img.attr('width')) || 145,
      file: await asset(lang, file),
    });
  }
  return { ...seo($), title: clean($('.inner-box h1').text()), quote: clean(box.find('.quote').first().text()), openLabel, certificates: items };
}

async function downloads(lang) {
  const $ = load(lang, 'files.html');
  const files = [];
  for (const a of contentBox($).find('a').toArray()) {
    const href = linkPath($(a).attr('href'));
    const isFile = ASSET_RE.test(decodeSafe(href));
    files.push({ label: clean($(a).text()), file: isFile ? await asset(lang, href) : href, download: isFile });
  }
  return { ...seo($), title: clean($('.inner-box h1').text()), files };
}

async function news(lang, ui) {
  const $ = load(lang, 'news.html');
  ui.newsTitle = clean($('.inner-box h1').text());
  const outDir = path.join(ROOT, 'content', lang, 'news');
  fs.mkdirSync(outDir, { recursive: true });
  const items = $('.news-item').toArray();
  let order = items.length;
  for (const it of items) {
    const href = $(it).find('a').first().attr('href');
    const slug = href.split('/').filter(Boolean).pop();
    const date = clean($(it).find('.news-date-time').text());
    const [d, m, y] = date.split('.');
    const textCol = $(it).find('.col-md-8').clone();
    textCol.find('.news-date-time, a').first().remove();
    textCol.find('a').first().remove();
    const excerpt = clean(textCol.text());

    const raw = fs.readFileSync(path.join(SRC, lang, 'news', `${slug}.html`), 'utf8');
    const $d = cheerio.load(raw);
    const det = $d('.news-detail').first();
    det.find('img.detail_picture, .news-date-time, script').remove();
    // Some article pages on the original are broken (they render the list): fall back to the list preview.
    let html = det.length ? det.html() ?? '' : textCol.html() ?? '';
    html = html.replace(/(<br\s*\/?>\s*){3,}/g, '<br><br>');
    const body = await fixRefs(lang, md(html));
    const fm = [
      '---',
      `title: ${JSON.stringify(clean($(it).find('a b').first().text()) || clean($d('.inner-box h1').text()))}`,
      `date: ${y}-${m}-${d}`,
      `image: ${JSON.stringify(await asset(lang, $(it).find('img').attr('src')))}`,
      `excerpt: ${JSON.stringify(excerpt)}`,
      `order: ${order--}`,
      '---',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(outDir, `${slug}.md`), fm + body + '\n');
  }
  return items.length;
}

// ------------------------------------------------------------------ main
const write = (lang, rel, data) => {
  const p = path.join(ROOT, 'content', lang, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
};

for (const lang of process.argv.slice(2)) {
  console.log(`== ${lang}`);
  fs.rmSync(path.join(ROOT, 'content', lang), { recursive: true, force: true });
  const s = await settings(lang);
  write(lang, 'pages/home.json', await home(lang));
  const about = await bodyPage(lang, 'about_o-nas.html');
  s.ui.aboutCrumb = crumbs(load(lang, 'about_o-nas.html'))[0] ?? '';
  write(lang, 'pages/about.json', about);
  if (COMPANY_PAGES.includes(lang)) write(lang, 'pages/company.json', await bodyPage(lang, 'about.html'));
  if (PRIVACY_PAGES.includes(lang)) write(lang, 'pages/privacy.json', await bodyPage(lang, 'politics.html'));
  write(lang, 'pages/partners.json', await partners(lang));
  write(lang, 'pages/vacancy.json', await bodyPage(lang, 'about_vacancy.html'));
  write(lang, 'pages/catalog.json', await catalog(lang));
  write(lang, 'pages/certificates.json', await certificates(lang));
  write(lang, 'pages/downloads.json', await downloads(lang));
  write(lang, 'pages/contacts.json', await bodyPage(lang, 'contacts.html'));
  const n = await news(lang, s.ui);
  write(lang, 'settings.json', s);
  console.log(`   news: ${n}`);
}
