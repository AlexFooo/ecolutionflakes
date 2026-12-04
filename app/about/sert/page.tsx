import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Certificates from '@/components/Certificates';
import { ABOUT_CRUMB } from '@/lib/crumbs';
import { getPage } from '@/lib/content';

const page = getPage('certificates');

// Same content as /sert/ (footer link "Zertifikate"); canonical points to /sert/.
export const metadata: Metadata = {
  title: page.seoTitle,
  description: page.seoDescription,
  alternates: { canonical: '/sert/' },
};

export default function AboutCertificatesPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[ABOUT_CRUMB, { label: page.title }]} />
      <Certificates quote={page.quote} openLabel={page.openLabel} items={page.certificates} />
    </>
  );
}
