import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { asset, getPage } from '@/lib/content';

const page = getPage('downloads');

export const metadata: Metadata = { title: page.seoTitle, description: page.seoDescription };

type FileItem = { label: string; file: string; download: boolean };

export default function DownloadsPage() {
  const files: FileItem[] = page.files;
  return (
    <>
      <PageHeader title={page.title} crumbs={[{ label: page.title }]} />
      <div className="container">
        <div className="row">
          {files.map((f, i) => (
            <div key={f.label} style={{ display: 'contents' }}>
              {i > 0 && (
                <div className="col-12">
                  <br />
                </div>
              )}
              <div className="col-12">
                <a href={asset(f.file)} download={f.download ? '' : undefined} className="dwnld-file">
                  {f.label}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
      <br />
      <br />
    </>
  );
}
