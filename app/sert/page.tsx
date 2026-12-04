import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Certificates from '@/components/Certificates';
import { getPage } from '@/lib/content';

const page = getPage('certificates');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

export default function CertificatesPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[{ label: page.title }]} />
      <Certificates quote={page.quote} openLabel={page.openLabel} items={page.certificates} />
    </>
  );
}
