import type { Metadata } from 'next';
import Link from 'next/link';

import { BookGrid } from '@/components/book-card';
import { Cover } from '@/components/cover';
import { Shelf } from '@/components/shelf';
import { GENRES } from '@/lib/books';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBooks } from '@/server/shop';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return { ...metadataOf({ lang, path: '/', title: t('home.title'), description: t('site.description') }) };
};

/** Never two spines of one colour side by side. */
const SHELF_STEP = 7;

export default async function HomePage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const books = await getBooks(lang);
  const onShelf = books.map((_, index) => books[(index * SHELF_STEP) % books.length]).filter((book) => !!book);
  const picks = books.filter(({ note }) => note).slice(0, 3);
  const newest = books.toSorted((a, b) => b.year - a.year).slice(0, 4);
  return (
    <>
      <section className="overflow-hidden bg-window text-window-fg">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-12 sm:px-6 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="max-w-3xl font-display text-4xl text-balance sm:text-6xl">{t('home.title')}</h1>
            <p className="max-w-xs text-lg">{t('home.text')}</p>
          </div>
          <Shelf books={onShelf} lang={lang} label={t('home.shelf')} />
        </div>
        <div className="h-8 bg-canvas sm:h-10" />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl">{t('home.picks')}</h2>
        <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-6">
          {picks.map((book, index) => (
            <li key={book.id}>
              <Link
                href={to(lang, `/books/${book.slug}`)}
                className="group flex items-end rounded-md focus-ring md:flex-col md:items-start"
              >
                <span
                  aria-hidden="true"
                  className="block w-36 shrink-0 shadow-raised transition-transform duration-slow group-hover:-translate-y-1 motion-reduce:transition-none sm:w-44"
                >
                  <Cover book={book} />
                </span>
                {/* The card someone left under it. */}
                <span
                  className={`relative -ms-5 mb-4 flex max-w-64 flex-col gap-2 bg-surface-raised p-4 shadow-raised transition-transform duration-slow group-hover:rotate-0 motion-reduce:transition-none md:ms-10 md:-mt-10 ${index % 2 ? '-rotate-2' : 'rotate-2'}`}
                >
                  <span className="text-md font-medium text-balance">{book.note}</span>
                  <span className="text-sm text-fg-muted">{t(`home.staff.${index + 1}`)}</span>
                  <span className="sr-only">{book.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">{t('home.newest')}</h2>
          <Link
            href={to(lang, '/books?sort=new')}
            className="rounded-sm text-md font-medium text-accent underline-offset-4 focus-ring hover:underline"
          >
            {t('home.all')}
          </Link>
        </div>
        <div className="mt-8">
          <BookGrid books={newest} lang={lang} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
        <h2 className="font-display text-3xl">{t('home.shelves')}</h2>
        <ul className="mt-6 border-t-2 border-fg">
          {GENRES.map((genre) => {
            const inside = books.filter((book) => book.genre === genre);
            return (
              <li key={genre} className="border-b border-border">
                <Link
                  href={to(lang, `/books?genre=${genre}`)}
                  className="group flex items-center gap-4 rounded-md py-4 focus-ring transition-[padding] hover:ps-4"
                >
                  <span className="font-display text-2xl sm:text-3xl">{t(`genre.${genre}`)}</span>
                  <span className="text-md text-fg-muted">{t('shelf.count', { count: inside.length })}</span>
                  <span aria-hidden="true" className="ms-auto flex h-16 items-end gap-0.5 overflow-hidden">
                    {inside.map(({ id, colours: [paper], spine }, index) => (
                      <span
                        key={id}
                        className="block transition-transform duration-slow group-hover:translate-y-0 motion-reduce:transition-none"
                        style={{
                          background: paper,
                          width: spine / 2 + 4,
                          height: 40 + ((index * 5) % 4) * 6,
                          transform: `translateY(${index * 2}px)`,
                        }}
                      />
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-accent text-accent-fg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="font-display text-3xl text-balance">{t('home.gift')}</h2>
            <p className="text-md">{t('home.giftText', { money: formats.money(4000) })}</p>
          </div>
          <Link href={to(lang, '/books')} className={buttonLook({ variant: 'outline', size: 'lg' })}>
            {t('home.browse')}
          </Link>
        </div>
      </section>
    </>
  );
}
