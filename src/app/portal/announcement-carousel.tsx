'use client';

import Link from 'next/link';
import { useState } from 'react';

type Highlight = {
  id: string;
  title: string;
  summary: string;
  href: string;
  date: string;
  dateTime: string;
  correction: boolean;
};

export function AnnouncementCarousel({ items }: { items: Highlight[] }) {
  const [position, setPosition] = useState(0);
  if (!items.length) return null;

  const index = position % items.length;
  const item = items[index];
  const move = (step: number) =>
    setPosition((current) => (current + step + items.length) % items.length);

  return (
    <section className="update-hero" aria-labelledby="update-hero-title">
      <header>
        <h2 id="update-hero-title">Announcements and news</h2>
        {items.length > 1 && (
          <div className="update-hero-controls">
            <button
              type="button"
              aria-label="Previous update"
              onClick={() => move(-1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next update"
              onClick={() => move(1)}
            >
              →
            </button>
          </div>
        )}
      </header>
      <div className="update-hero-slide" aria-live="polite" aria-atomic="true">
        <div className="update-hero-meta">
          <span>{item.correction ? 'Correction' : 'Announcement'}</span>
          <time dateTime={item.dateTime}>{item.date}</time>
          {items.length > 1 && (
            <span className="update-hero-position">
              {index + 1} of {items.length}
            </span>
          )}
        </div>
        <h3>{item.title}</h3>
        <p>{item.summary}</p>
        <Link className="button" href={item.href}>
          {item.correction ? 'Open correction' : 'Read announcement'}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
