import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { asset, formatDate, getAllNews } from '@/lib/content';

export const metadata: Metadata = { title: 'Neuigkeiten', description: 'Neuigkeiten' };

export default function NewsListPage() {
  const news = getAllNews();
  return (
    <>
      <PageHeader title="Neuigkeiten" crumbs={[{ label: 'Neuigkeiten' }]} />
      <div className="container inner-news-box">
        <div className="row">
          <div className="col-md-12">
            <div className="news-list">
              {news.map((n) => (
                <div className="news-item row" key={n.slug}>
                  <div className="col-12 col-md-4">
                    {n.image && (
                      <Link href={`/news/${n.slug}/`}>
                        <img className="preview_picture" src={asset(n.image)} alt={n.title} style={{ float: 'left' }} />
                      </Link>
                    )}
                  </div>
                  <div className="col-12 col-md-8">
                    <span className="news-date-time">{formatDate(n.date)}</span>
                    <Link href={`/news/${n.slug}/`}>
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
