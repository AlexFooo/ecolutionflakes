// Generates public/admin/config.yml for Decap CMS: one group of collections (news, pages, settings) per language.
// Run after changing fields: node scripts/gen-cms-config.mjs
import fs from 'node:fs';

const LANGS = [
  { code: 'ru', label: 'RU', name: 'Русский' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'de', label: 'DE', name: 'Deutsch' },
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'zh', label: '中文', name: '中文' },
];
const EXTRA_PAGES = { company: ['ru', 'en'], privacy: ['ru', 'en'] };

// ---------------------------------------------------------------- field helpers
const str = (name, label, extra = {}) => ({ name, label, widget: 'string', ...extra });
const text = (name, label, extra = {}) => ({ name, label, widget: 'text', ...extra });
const mdw = (name, label, extra = {}) => ({ name, label, widget: 'markdown', ...extra });
const img = (name, label, extra = {}) => ({ name, label, widget: 'image', ...extra });
const bool = (name, label, def = false) => ({ name, label, widget: 'boolean', default: def, required: false });
const list = (name, label, fields, extra = {}) => ({ name, label, widget: 'list', fields, ...extra });
const seo = [str('seoTitle', 'SEO заголовок (title)'), text('seoDescription', 'SEO описание (description)', { required: false })];
const titleF = str('title', 'Заголовок H1');
const link = [str('label', 'Текст'), str('url', 'Ссылка', { hint: 'Путь без языка, например /catalog/ — язык добавится сам' })];

const PAGES = {
  home: {
    label: 'Главная',
    fields: [
      ...seo,
      list('slides', 'Слайдер', [img('image', 'Картинка')]),
      titleF,
      img('introImage', 'Картинка слева от текста'),
      mdw('intro', 'Текст'),
      text('quote', 'Цитата'),
      img('stepsImage', 'Картинка схемы производства'),
      list('steps', 'Этапы производства', [str('text', 'Текст')], { summary: '{{fields.text}}' }),
      str('industriesTitle', 'Заголовок «Отрасли»'),
      list('industries', 'Отрасли', [str('title', 'Название'), img('image', 'Картинка'), bool('big', 'Большая плитка')], { summary: '{{fields.title}}' }),
      str('deliveryTitle', 'Заголовок «Доставка»'),
      text('deliveryText', 'Текст «Доставка»'),
      img('deliveryImage', 'Карта мира'),
    ],
  },
  company: { label: 'О компании (/about/)', fields: [...seo, titleF, mdw('body', 'Текст')] },
  about: { label: 'Об Ecolution', fields: [...seo, titleF, mdw('body', 'Текст')] },
  partners: {
    label: 'Партнёры',
    fields: [
      ...seo,
      titleF,
      text('quote', 'Цитата'),
      list('partners', 'Партнёры', [str('name', 'Название'), str('country', 'Страна', { required: false }), img('logo', 'Логотип')], {
        summary: '{{fields.name}} — {{fields.country}}',
      }),
    ],
  },
  vacancy: { label: 'Вакансии', fields: [...seo, titleF, mdw('body', 'Текст')] },
  catalog: {
    label: 'Продукция',
    fields: [
      ...seo,
      titleF,
      str('breadcrumb', 'Хлебная крошка'),
      mdw('body', 'Текст'),
      text('specsQuote', 'Цитата перед показателями'),
      mdw('specs', 'Показатели (список)'),
      text('packagingTitle', 'Упаковка — заголовок'),
      mdw('packaging', 'Упаковка (список)'),
      text('bottomQuote', 'Цитата внизу'),
    ],
  },
  certificates: {
    label: 'Сертификаты',
    fields: [
      ...seo,
      titleF,
      text('quote', 'Цитата'),
      str('openLabel', 'Текст ссылки «(открыть)»'),
      list(
        'certificates',
        'Сертификаты',
        [
          str('name', 'Название'),
          text('description', 'Описание'),
          img('image', 'Превью'),
          { name: 'imageWidth', label: 'Ширина превью (px)', widget: 'number', value_type: 'int', default: 145 },
          { name: 'file', label: 'PDF', widget: 'file' },
        ],
        { summary: '{{fields.name}}' },
      ),
    ],
  },
  downloads: {
    label: 'Загрузки',
    fields: [
      ...seo,
      titleF,
      list(
        'files',
        'Файлы',
        [
          str('label', 'Текст ссылки'),
          { name: 'file', label: 'Файл или ссылка', widget: 'file', hint: 'Загрузите PDF или впишите путь, например /sert/' },
          bool('download', 'Скачивать как файл', true),
        ],
        { summary: '{{fields.label}}' },
      ),
    ],
  },
  contacts: { label: 'Контакты', fields: [...seo, titleF, mdw('body', 'Текст')] },
  privacy: { label: 'Политика конфиденциальности', fields: [...seo, titleF, mdw('body', 'Текст')] },
};

const SETTINGS_FIELDS = [
  str('siteName', 'Название сайта'),
  text('defaultDescription', 'SEO описание по умолчанию'),
  img('logo', 'Логотип в шапке'),
  img('footerLogo', 'Логотип в футере'),
  str('phone', 'Телефон (как показывать)'),
  str('phoneHref', 'Телефон для ссылки (без пробелов)'),
  str('email', 'E-mail'),
  text('address', 'Адрес'),
  str('copyright', 'Копирайт (компания)'),
  str('yandexMapSrc', 'Яндекс.Карта (URL скрипта конструктора)'),
  list('menu', 'Главное меню', [...link, list('children', 'Подменю', link, { required: false })], { summary: '{{fields.label}}' }),
  list('footerColumn1', 'Футер — колонка 1', [...link, bool('big', 'Крупно')], { summary: '{{fields.label}}' }),
  list('footerColumn2', 'Футер — колонка 2', [...link, bool('big', 'Крупно')], { summary: '{{fields.label}}' }),
  {
    name: 'form',
    label: 'Форма заявки',
    widget: 'object',
    fields: [
      str('title', 'Заголовок'),
      text('subtitle', 'Подзаголовок'),
      str('namePlaceholder', 'Поле «Имя»'),
      str('phonePlaceholder', 'Поле «Телефон»'),
      str('emailPlaceholder', 'Поле «E-mail»'),
      str('commentPlaceholder', 'Поле «Комментарий»'),
      str('requiredNote', 'Подсказка про обязательные поля'),
      str('submitLabel', 'Текст кнопки'),
      str('successMessage', 'Сообщение после отправки'),
    ],
  },
  {
    name: 'ui',
    label: 'Подписи интерфейса',
    widget: 'object',
    fields: [
      str('aboutCrumb', 'Крошка «О компании»'),
      str('newsTitle', 'Заголовок «Новости»'),
      str('backToList', 'Ссылка «Возврат к списку»'),
      str('globalSite', 'Ссылка на глобальный сайт (только RU)', { required: false }),
    ],
  },
];

// ---------------------------------------------------------------- collections
const collections = [];
for (const { code, label, name } of LANGS) {
  collections.push({
    name: `${code}_news`,
    label: `${label} · Новости`,
    label_singular: `Новость (${name})`,
    folder: `content/${code}/news`,
    create: true,
    slug: '{{slug}}',
    sortable_fields: ['date', 'title'],
    summary: '{{fields.date}} — {{title}}',
    fields: [
      str('title', 'Заголовок'),
      { name: 'date', label: 'Дата', widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'DD.MM.YYYY', time_format: false, picker_utc: true },
      img('image', 'Картинка-превью', { required: false }),
      text('excerpt', 'Анонс (в списке новостей)'),
      { name: 'order', label: 'Порядок при одинаковой дате', widget: 'number', value_type: 'int', default: 0, required: false },
      mdw('body', 'Текст'),
    ],
  });
  collections.push({
    name: `${code}_pages`,
    label: `${label} · Страницы`,
    files: Object.entries(PAGES)
      .filter(([key]) => !EXTRA_PAGES[key] || EXTRA_PAGES[key].includes(code))
      .map(([key, p]) => ({ name: key, label: p.label, file: `content/${code}/pages/${key}.json`, fields: p.fields })),
  });
  collections.push({
    name: `${code}_settings`,
    label: `${label} · Настройки`,
    files: [{ name: 'settings', label: `Шапка, меню, футер, форма (${name})`, file: `content/${code}/settings.json`, fields: SETTINGS_FIELDS }],
  });
}
const siteCollection = {
  name: 'site',
  label: 'Домены сайтов',
  files: [
    {
      name: 'site',
      label: 'Домены всех языков',
      file: 'content/site.json',
      fields: [
        {
          name: 'domains',
          label: 'Домены',
          widget: 'object',
          hint: 'Используются в переключателе языков, sitemap и SEO. Без слэша в конце.',
          fields: LANGS.map(({ code, name }) => str(code, name)),
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- YAML (JSON is valid YAML)
const header = `# Generated by scripts/gen-cms-config.mjs — edit that script, not this file.
# Production: Netlify Identity + Git Gateway. Locally: "npm run cms" + "npm run dev", then open http://localhost:3000/admin/index.html
`;
const config = {
  backend: { name: 'git-gateway', branch: 'main' },
  local_backend: true,
  locale: 'ru',
  site_url: '/',
  logo_url: '/assets/images/logo+.jpg',
  media_folder: 'public/uploads',
  public_folder: '/uploads',
  collections,
};
const out = (file, cols) => fs.writeFileSync(`public/admin/${file}`, header + JSON.stringify({ ...config, collections: cols }, null, 2) + '\n');
// All languages: used locally (npm run dev + npm run cms).
out('config.yml', [...collections, siteCollection]);
// One language per domain: scripts/build.mjs puts it in dist/<lang>/admin/config.yml.
for (const { code } of LANGS) out(`config.${code}.yml`, [...collections.filter((c) => c.name.startsWith(code + '_')), siteCollection]);
console.log(`config.yml: ${collections.length + 1} collections; config.<lang>.yml for ${LANGS.map((l) => l.code).join(', ')}`);
