import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { ABOUT_CRUMB } from '@/lib/crumbs';
import { asset, getPage } from '@/lib/content';

const page = getPage('partners');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

type Partner = { name: string; country: string; logo: string };

export default function PartnersPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[ABOUT_CRUMB, { label: page.title }]} />
      <div className="container">
        <p className="quote">{page.quote}</p>
        <div className="row">
          {(page.partners as Partner[]).map((p) => (
            <div className="col-md-3 col-6 part" key={p.name}>
              <div
                className="picboxox"
                style={{ background: `url("${asset(p.logo)}") no-repeat center center`, backgroundSize: 'contain' }}
              />
              <div className="name">{p.name}</div>
              <div className="country">{p.country}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
