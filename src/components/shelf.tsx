import type { CSSProperties } from 'react';
import Link from 'next/link';

import type { Book } from '@/lib/books';
import { type Lang, to } from '@/lib/lang';

import { Cover } from './cover';

/** Books with their spines out. Reach for one and it shows its cover. */
export const Shelf = ({ books, lang, label }: { books: Book[]; lang: Lang; label: string }) => (
  <ul aria-label={label} className="shelf">
    {books.map((book, index) => {
      const [paper, ink] = book.colours;
      return (
        <li key={book.id} className={index === 3 ? 'is-out' : undefined} style={{ '--n': index } as CSSProperties}>
          <Link
            href={to(lang, `/books/${book.slug}`)}
            style={
              {
                '--paper': paper,
                '--b': ink,
                '--thick': `${book.spine + 10}px`,
                '--tall': `${13 + ((index * 7) % 5) * 0.6}rem`,
              } as CSSProperties
            }
          >
            <span className="spine text-sm">
              <span className="truncate font-display">{book.title}</span>
              <span aria-hidden="true" className="truncate text-2xs opacity-80">
                {book.author.split(' ').at(-1)}
              </span>
            </span>
            <span aria-hidden="true" className="contents">
              <Cover book={book} />
            </span>
          </Link>
        </li>
      );
    })}
  </ul>
);
