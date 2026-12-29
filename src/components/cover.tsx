import type { CSSProperties } from 'react';

import type { Book } from '@/lib/books';
import { cn } from '@/lib/cn';

import { COVER_ART } from './cover-art';

type Props = { book: Pick<Book, 'title' | 'author' | 'art' | 'colours'>; className?: string };

/** A printed cover: drawn, not photographed, so it is sharp at any size and says its title in the page's language. */
export function Cover({ book: { title, author, art, colours }, className }: Props) {
  const [paper = '#14213d', ink = '#ffffff', third = ink, fourth = paper] = colours;
  const Art = COVER_ART[art];
  return (
    <div
      className={cn('cover @container', className)}
      style={{ '--paper': paper, '--b': ink, '--c': third, '--d': fourth } as CSSProperties}
    >
      <svg viewBox="0 0 200 300" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        {Art && <Art />}
      </svg>
      <p className="cover-title font-display">{title}</p>
      <p className="cover-author">{author}</p>
    </div>
  );
}
