'use client';

import { useCallback, useEffect, useState } from 'react';
import { asset } from '@/lib/content-client';

/** Replacement for the original Owl Carousel hero slider (loop, autoplay, pause on hover, arrows, dots). */
export default function Slider({ slides }: { slides: { image: string }[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) return null;

  return (
    <div
      className="owl-carousel owl-main owl-loaded"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="owl-stage-outer">
        <div className="owl-stage" style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((s, i) => (
            <div className="owl-item" key={i} aria-hidden={i !== index}>
              <div className="slide" style={{ background: `url("${asset(s.image)}")` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="owl-nav">
        <button type="button" className="owl-prev" aria-label="Zurück" onClick={() => go(index - 1)}>
          <hr />
          <hr />
        </button>
        <button type="button" className="owl-next" aria-label="Weiter" onClick={() => go(index + 1)}>
          <hr />
          <hr />
        </button>
      </div>
      <div className="owl-dots">
        {slides.map((_, i) => (
          <button
            type="button"
            key={i}
            className={`owl-dot${i === index ? ' active' : ''}`}
            aria-label={`Slide ${i + 1}`}
            onClick={() => go(i)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}
