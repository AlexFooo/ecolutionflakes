import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Html from '@/components/Html';
import { ABOUT_CRUMB } from '@/lib/crumbs';
import { getPage, md } from '@/lib/content';

const page = getPage('vacancy');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

export default function VacancyPage() {
  return (
    <>
      <PageHeader title={page.title} crumbs={[ABOUT_CRUMB, { label: page.title }]} />
      <Html className="container" html={md(page.body)} />
    </>
  );
}
