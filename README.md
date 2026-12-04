# Ecolution Kartoffelflocken — de.ecolutionflakes.com

A copy of https://de.ecolutionflakes.com/ built with **Next.js 16 (React 19)** and **Decap CMS** for managing content.
The site builds to static HTML (`output: 'export'`) in the `out/` folder.

## Run locally

```bash
npm install
npm run dev          # site at http://localhost:3000
npm run cms          # in a second terminal: local Decap backend (decap-server)
```

CMS locally: http://localhost:3000/admin/index.html → "Login" (no password; changes are written straight to `content/`).

## Build

```bash
npm run build        # → out/
npm start            # preview out/
```

## Structure

| Path | What it holds |
|---|---|
| `content/settings.json` | Phone, e-mail, address, menu, footer, language links, form text |
| `content/pages/*.json` | Page content: home, about, partners, vacancy, catalog, certificates, downloads, contacts |
| `content/news/*.md` | News (frontmatter + markdown) |
| `public/admin/` | Decap CMS (`index.html`, `config.yml`) |
| `public/css/` | Original site styles (bootstrap.css, styles.css, colors.css) |
| `public/assets`, `public/css/images`, `public/about/sert`, `public/news`, `public/upload` | Original images and PDFs, at the same URLs as before |
| `public/uploads/` | New files uploaded through the CMS |
| `app/` | Next.js pages (App Router) |
| `components/` | Header, Footer, Slider, ContactForm, YandexMap, etc. |
| `scripts/import-news.mjs` | One-off script that imported news from the original site (needs `_source/`) |

## Deploy (Netlify)

1. Push the repository to GitHub and connect it to Netlify (`netlify.toml` is already set up: `npm run build` → `out`).
2. Site settings → Identity → Enable; Registration → Invite only; Services → **Git Gateway** → Enable.
3. Invite editors under Identity → they log in at `https://<domain>/admin/`.
4. The contact form is handled by **Netlify Forms** (form `contact`); turn on e-mail notifications under Forms → Notifications.

## Differences from the original

- jQuery/Owl Carousel replaced with React components (slider, mobile menu); markup and CSS kept the same.
- Form: Netlify Forms instead of `/include/form-script.php`.
- `/about/` (an untranslated Spanish leftover page on the original) → 301 to `/about/o-nas/`.
- `/about/sert/` shows the same German certificates as `/sert/` (the original had an old English copy there).
