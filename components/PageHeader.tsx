import Link from 'next/link';
import { localize, type Locale } from '@/lib/i18n';

export type Crumb = { label: string; url?: string };

/** H1 + breadcrumbs block used by all inner pages (markup matches the original Bitrix template). */
export default function PageHeader({ title, crumbs, lang }: { title: string; crumbs: Crumb[]; lang: Locale }) {
  return (
    <div className="container inner-box">
      <h1>{title}</h1>
      <div className="bx-breadcrumb" itemScope itemType="http://schema.org/BreadcrumbList">
        {crumbs.map((c, i) => (
          <div
            className="bx-breadcrumb-item"
            key={i}
            itemProp="itemListElement"
            itemScope
            itemType="http://schema.org/ListItem"
          >
            {i > 0 && <i className="bx-sep">›</i>}
            {c.url ? (
              <Link href={localize(lang, c.url)} title={c.label} itemProp="item">
                <span itemProp="name">{c.label}</span>
              </Link>
            ) : (
              <span itemProp="name">{c.label}</span>
            )}
            <meta itemProp="position" content={String(i + 1)} />
          </div>
        ))}
        <div style={{ clear: 'both' }}></div>
      </div>
    </div>
  );
}
