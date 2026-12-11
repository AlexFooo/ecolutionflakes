# Scripts

- `gen-routes.mjs` — writes the thin route files in `app/(ru)/**` (Russian, site root) and `app/[lang]/**` (de, en, es, zh). Edit its table and rerun to add a page.
- `gen-cms-config.mjs` — writes `public/admin/config.yml` (Decap CMS) with one group of collections per language. Rerun after changing fields.
- `import-site.mjs` — one-off importer used to copy the five original Bitrix sites into `content/<lang>/`. Needs the downloaded HTML in `_source/` (not in git).
