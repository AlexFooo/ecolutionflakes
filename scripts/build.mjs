// Builds the static site for one or more languages, each into dist/<lang>/ (ready to upload to that domain).
//   node scripts/build.mjs ru            → dist/ru  (ecolution.by)
//   node scripts/build.mjs en de es zh   → dist/en, dist/de, ...
//   node scripts/build.mjs all
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ALL = ['ru', 'en', 'de', 'es', 'zh'];
let langs = process.argv.slice(2);
if (!langs.length || langs.includes('all')) langs = ALL;
for (const l of langs) if (!ALL.includes(l)) throw new Error(`Unknown language "${l}". Use: ${ALL.join(', ')}, all`);

const site = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));

for (const lang of langs) {
  console.log(`\n=== Building ${lang} → ${site.domains[lang]}`);
  fs.rmSync('out', { recursive: true, force: true });
  execSync('npx next build', { stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_SITE_LOCALE: lang } });

  // Pages that exist only on some language sites (see PAGE_LOCALES in lib/i18n.ts): plain HTML redirect,
  // so it works without JavaScript and on any hosting.
  const redirects = {
    '/about/': { langs: ['ru', 'en'], to: '/about/o-nas/' },
    '/politics/': { langs: ['ru', 'en'], to: `${site.domains.en.replace(/\/$/, '')}/politics/` },
  };
  for (const [from, { langs: has, to }] of Object.entries(redirects)) {
    if (has.includes(lang)) continue;
    const dir = path.join('out', from);
    fs.mkdirSync(dir, { recursive: true }); // only index.html is replaced: /about/ still holds its subpages
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="robots" content="noindex">` +
        `<meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${to}">` +
        `<script>location.replace(${JSON.stringify(to)})</script></head><body><a href="${to}">${to}</a></body></html>`,
    );
  }

  // Keep only this language's localized images.
  for (const other of ALL) if (other !== lang) fs.rmSync(path.join('out', 'media', other), { recursive: true, force: true });

  // CMS on this domain edits only this language.
  fs.copyFileSync(path.join('public', 'admin', `config.${lang}.yml`), path.join('out', 'admin', 'config.yml'));
  for (const l of ALL) fs.rmSync(path.join('out', 'admin', `config.${l}.yml`), { force: true });

  const dest = path.join('dist', lang);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync('dist', { recursive: true });
  // Copy instead of rename: on Windows a rename right after the build often fails with EPERM (file locks).
  fs.cpSync('out', dest, { recursive: true });
  fs.rmSync('out', { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  console.log(`=== ${lang}: done → ${dest}`);
}
