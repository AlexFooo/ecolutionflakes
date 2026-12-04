import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Html from '@/components/Html';
import { getPage, md } from '@/lib/content';

const page = getPage('catalog');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

/** Adds the original "green-b" list class to markdown-generated <ul>. */
const greenList = (src: string) => md(src).replace(/<ul>/g, '<ul class="green-b">');

export default function CatalogPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[{ label: page.breadcrumb || page.title }]} />
      <div className="container">
        <Html html={md(page.body)} />
        <p className="quote">&nbsp; {page.specsQuote}</p>
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <Html className="green-box" html={greenList(page.specs)} />
            </div>
            <div className="col-md-6">
              <div className="white-box">
                <div className="tit">{page.packagingTitle}</div>
                <Html html={greenList(page.packaging)} />
              </div>
            </div>
          </div>
          <br />
          <hr />
          <br />
          <p className="quote">{page.bottomQuote}</p>
        </div>
        <br />
      </div>
    </>
  );
}
