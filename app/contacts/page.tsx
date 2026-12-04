import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Html from '@/components/Html';
import YandexMap from '@/components/YandexMap';
import { getPage, getSettings, md } from '@/lib/content';

const page = getPage('contacts');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

export default function ContactsPage() {
  const settings = getSettings();
  return (
    <>
      <PageHeader title={page.title} crumbs={[{ label: page.title }]} />
      <Html className="container contacts-body" html={md(page.body)} />
      <br />
      <YandexMap src={settings.yandexMapSrc} />
    </>
  );
}
