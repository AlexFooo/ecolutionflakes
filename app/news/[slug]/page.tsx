import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import Html from '@/components/Html';
import { NEWS_CRUMB } from '@/lib/crumbs';
import { asset, formatDate, getAllNews, getNews } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllNews().map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = getNews((await params).slug);
  return n ? { title: n.title, description: n.excerpt, openGraph: { images: n.image ? [asset(n.image)] : [] } } : {};
}

export default async function NewsDetailPage({ params }: Props) {
  const n = getNews((await params).slug);
  if (!n) notFound();
  return (
    <>
      <PageHeader title={n.title} crumbs={[NEWS_CRUMB, { label: n.title }]} />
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
              <Link href="/news/">Zurück zur Liste</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
