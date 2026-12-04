import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Html from '@/components/Html';
import { ABOUT_CRUMB } from '@/lib/crumbs';
import { asset, getPage, md } from '@/lib/content';

const page = getPage('about');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

export default function AboutPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[ABOUT_CRUMB, { label: page.title }]} />
      <div className="container">
        <Html html={md(page.body)} />
        {page.image && (
          <p style={{ textAlign: 'center' }}>
            <img width="100%" src={asset(page.image)} alt={page.title} />
          </p>
        )}
        {page.youtubeId && (
          <>
            <p style={{ textAlign: 'center' }}>
              <b>{page.videoTitle}</b>
            </p>
            <div className="video-box">
              <iframe
                src={`https://www.youtube.com/embed/${page.youtubeId}`}
                title={page.videoTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </>
        )}
      </div>
      <br />
    </>
  );
}
