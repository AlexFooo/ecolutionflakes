'use client';

import { useEffect, useRef } from 'react';

/** Yandex Maps constructor widget: the script renders the map next to its own <script> tag. */
export default function YandexMap({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box || !src || box.childElementCount) return;
    const s = document.createElement('script');
    s.type = 'text/javascript';
    s.charset = 'utf-8';
    s.async = true;
    s.src = src;
    box.appendChild(s);
  }, [src]);

  return <div className="container-fluid ymaps" ref={ref} />;
}
