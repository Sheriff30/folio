import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';

import { BookGrid } from '@/components/book-card';
import { findBooks, GENRES, readSearch, searchPath, SORTS } from '@/lib/books';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBooks } from '@/server/shop';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = async ({ params, searchParams }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  const { genre } = readSearch(await searchParams);
  return metadataOf({
    lang,
    path: genre ? `/books?genre=${genre}` : '/books',
    title: t(genre ? `genre.${genre}` : 'nav.books'),
    description: t('shelf.text'),
  });
};

const pill = (isOn: boolean) =>
  cn(
    'shrink-0 rounded-full border px-3.5 py-1.5 text-base font-medium whitespace-nowrap focus-ring',
    isOn ? 'border-fg bg-fg text-fg-inverse' : 'border-border-strong text-fg hover:bg-hover',
  );

export default async function BooksPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const search = readSearch(await searchParams);
  const books = await getBooks(lang);
  const found = findBooks(books, search);
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{t(search.genre ? `genre.${search.genre}` : 'nav.books')}</h1>
          <p className="mt-1 text-md text-fg-muted">
            {search.q
              ? t('shelf.found', { count: found.length, q: search.q })
              : t('shelf.count', { count: found.length })}
          </p>
        </div>
        <search aria-label={t('shelf.here')} className="max-sm:w-full">
          <form action={to(lang, '/books')} className="flex gap-2">
            {search.genre && <input type="hidden" name="genre" value={search.genre} />}
            <input
              type="search"
              name="q"
              defaultValue={search.q}
              key={search.q}
              aria-label={t('shelf.search')}
              placeholder={t('shelf.search')}
              className="h-10 min-w-0 rounded-md border focus-ring-input border-border-strong bg-surface px-3 text-base text-fg placeholder:text-fg-muted max-sm:grow sm:w-64"
            />
            <button type="submit" aria-label={t('shelf.find')} className={cn(buttonLook({ size: 'icon' }), 'size-10')}>
              <Search aria-hidden="true" />
            </button>
          </form>
        </search>
      </div>
      <div className="flex flex-col gap-3 border-y border-border py-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label={t('shelf.genres')} className="-mx-1 scrollbar-none flex gap-2 overflow-x-auto p-1">
          {[null, ...GENRES].map((genre) => (
            <Link
              key={genre}
              href={to(lang, searchPath(search, { genre }))}
              aria-current={search.genre === genre ? 'page' : undefined}
              className={pill(search.genre === genre)}
            >
              {t(genre ? `genre.${genre}` : 'shelf.all')}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('shelf.sort')} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
          {SORTS.map((sort) => (
            <Link
              key={sort}
              href={to(lang, searchPath(search, { sort }))}
              aria-current={search.sort === sort ? 'true' : undefined}
              className={cn(
                'rounded-sm py-1 focus-ring',
                search.sort === sort
                  ? 'font-semibold text-fg underline decoration-2 underline-offset-8'
                  : 'text-fg-muted hover:text-fg',
              )}
            >
              {t(`sort.${sort}`)}
            </Link>
          ))}
        </nav>
      </div>
      {found.length ? (
        <BookGrid books={found} lang={lang} />
      ) : (
        <Empty isInside title={t('shelf.none')} text={t('shelf.noneText')}>
          <Link href={to(lang, '/books')} className={buttonLook({ size: 'lg' })}>
            {t('home.browse')}
          </Link>
        </Empty>
      )}
    </div>
  );
}
