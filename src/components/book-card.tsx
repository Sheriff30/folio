import Link from 'next/link';

import type { Book } from '@/lib/books';
import { type Lang, to } from '@/lib/lang';
import { languageOf } from '@/server/words';

import { Cover } from './cover';

/** A book face out, with what it costs. */
export async function BookCard({ book, lang }: { book: Book; lang: Lang }) {
  const { t, formats } = await languageOf(Promise.resolve({ lang }));
  return (
    <Link href={to(lang, `/books/${book.slug}`)} className="group flex flex-col gap-3 rounded-md focus-ring">
      <span className="block rounded-lg bg-surface-sunken p-5 transition-colors group-hover:bg-window sm:p-7">
        <span
          aria-hidden="true"
          className="block shadow-raised transition-transform duration-slow group-hover:-translate-y-1.5 group-hover:-rotate-2 motion-reduce:transition-none"
        >
          <Cover book={book} />
        </span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-md font-semibold text-balance text-fg">{book.title}</span>
        <span className="text-fg-muted">{book.author}</span>
        <span className="mt-1 text-md font-semibold text-fg tabular-nums">
          {book.stock ? (
            formats.money(book.price)
          ) : (
            <span className="font-normal text-fg-muted">{t('book.soldOut')}</span>
          )}
        </span>
      </span>
    </Link>
  );
}

export const BookGrid = ({ books, lang }: { books: Book[]; lang: Lang }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
    {books.map((book) => (
      <li key={book.id}>
        <BookCard book={book} lang={lang} />
      </li>
    ))}
  </ul>
);
