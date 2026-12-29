import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AddToBag, SaveBook } from '@/components/book-forms';
import { BookGrid } from '@/components/book-card';
import { Cover } from '@/components/cover';
import { to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { metadataOf } from '@/server/metadata';
import { getBooks, getSaved } from '@/server/shop';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }> };

const findBook = async (params: Props['params']) => {
  const language = await languageOf(params);
  const { slug } = await params;
  const books = await getBooks(language.lang);
  const book = books.find((each) => each.slug === slug);
  if (!book) notFound();
  return { ...language, books, book };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, book } = await findBook(params);
  return metadataOf({ lang, path: `/books/${book.slug}`, title: book.title, description: book.blurb });
};

export default async function BookPage({ params }: Props) {
  const { lang, t, formats, books, book } = await findBook(params);
  const saved = await getSaved();
  const near = [
    ...books.filter(({ genre, author, id }) => id !== book.id && (genre === book.genre || author === book.author)),
    ...books.filter(({ genre }) => genre !== book.genre),
  ].slice(0, 4);
  const facts: [string, string][] = [
    ['book.pages', formats.number(book.pages)],
    ['book.year', String(book.year)],
    ['book.shelf', t(`genre.${book.genre}`)],
  ];
  // What search engines show next to the page: the price, and whether we have it.
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    author: { '@type': 'Person', name: book.author },
    numberOfPages: book.pages,
    description: book.blurb,
    offers: {
      '@type': 'Offer',
      price: book.price / 100,
      priceCurrency: 'USD',
      availability: `https://schema.org/${book.stock ? 'InStock' : 'OutOfStock'}`,
      url: `${SITE_URL}${to(lang, `/books/${book.slug}`)}`,
    },
  };
  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(product).replaceAll('<', '\\u003c') }}
      />
      <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        <div className="flex items-center justify-center rounded-lg bg-window px-10 py-12 md:sticky md:top-20 md:self-start">
          <div aria-hidden="true" className="opens w-full max-w-72 shadow-overlay">
            <Cover book={book} />
          </div>
        </div>
        <div className="flex flex-col gap-7">
          <header className="flex flex-col gap-2">
            <h1 className="font-display text-4xl text-balance sm:text-5xl">{book.title}</h1>
            <Link
              href={`${to(lang, '/books')}?q=${encodeURIComponent(book.author)}`}
              className="w-fit rounded-sm text-lg text-fg-muted underline-offset-4 focus-ring hover:text-fg hover:underline"
            >
              {book.author}
            </Link>
          </header>
          <p className="max-w-prose text-lg text-pretty">{book.blurb}</p>
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-display text-3xl tabular-nums">{formats.money(book.price)}</p>
            <p
              className={book.stock > 0 && book.stock < 4 ? 'text-md font-medium text-danger' : 'text-md text-fg-muted'}
            >
              {t(book.stock === 0 ? 'book.none' : book.stock < 4 ? 'book.few' : 'book.here', { count: book.stock })}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <AddToBag book={book.id} isSoldOut={book.stock === 0} />
            <SaveBook book={book.id} isSaved={saved.includes(book.id)} />
          </div>
          {book.note && (
            <figure className="max-w-sm -rotate-1 bg-surface-raised p-5 shadow-raised">
              <blockquote className="text-lg font-medium text-balance">{book.note}</blockquote>
              <figcaption className="mt-2 text-fg-muted">{t('book.note')}</figcaption>
            </figure>
          )}
          <section className="border-t-2 border-fg pt-5">
            <h2 className="text-md font-semibold text-fg-muted">{t('book.opening')}</h2>
            <p className="mt-3 max-w-prose text-xl leading-relaxed text-pretty first-letter:float-start first-letter:me-2 first-letter:font-display first-letter:text-6xl first-letter:leading-none first-letter:text-accent rtl:first-letter:float-none rtl:first-letter:me-0 rtl:first-letter:text-xl">
              {book.opening}
            </p>
          </section>
          <dl className="grid grid-cols-3 gap-4 border-t border-border pt-5">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-fg-muted">{t(label)}</dt>
                <dd className="text-lg font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <section className="pt-20">
        <h2 className="mb-8 font-display text-3xl">{t('book.near')}</h2>
        <BookGrid books={near} lang={lang} />
      </section>
    </article>
  );
}
