// One-off import: converts downloaded Bitrix news pages (_source/) into content/news/*.md
import fs from 'node:fs';
import path from 'node:path';
import TurndownService from 'turndown';

const SRC = '_source';
const OUT = 'content/news';
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });

const decode = (s) =>
  s
    .replace(/&#40;/g, '(')
    .replace(/&#41;/g, ')')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .trim();

const list = fs.readFileSync(path.join(SRC, 'news.html'), 'utf8');
const items = list.split('<div class="news-item row"').slice(1);

let order = items.length;
for (const item of items) {
  const href = item.match(/href="\/news\/([^"]+)\/"/)[1];
  const img = item.match(/src="([^"]+)"/)?.[1] ?? '';
  const date = item.match(/news-date-time">([^<]+)</)[1].trim();
  const [d, m, y] = date.split('.');

  const html = fs.readFileSync(path.join(SRC, 'news', `${href}.html`), 'utf8');
  const title = decode(html.match(/<h1>([\s\S]*?)<\/h1>/)[1]);
  let body = html.match(/<div class="news-detail[^"]*">([\s\S]*?)<span class="news-date-time">/)[1];
  body = body.replace(/<img[^>]*class="detail_picture"[^>]*\/>/, '');
  body = body.replace(/(<br\s*\/?>\s*){3,}/g, '<br><br>');
  let md = td.turndown(body).replace(/\n{3,}/g, '\n\n').trim();

  // Excerpt from list preview text
  const preview = item
    .split('</b></a><br />')[1]
    ?.split('<div style="clear:both">')[0]
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

  const fm = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `date: ${y}-${m}-${d}`,
    `image: ${JSON.stringify(decodeURI(img))}`,
    `excerpt: ${JSON.stringify(decode(preview ?? ''))}`,
    `order: ${order--}`,
    '---',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, `${href}.md`), fm + md + '\n');
  console.log('ok', href);
}
