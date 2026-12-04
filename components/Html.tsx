/** Renders trusted HTML produced from CMS markdown at build time. */
export default function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
