/** Encode a public file path (spaces, cyrillic, "+") for use in src/href/url(). Safe for client components. */
export function asset(p: string | undefined): string {
  if (!p) return '';
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  return encodeURI(p);
}
