import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

import { Quantity } from '@/components/book-forms';
import { Cover } from '@/components/cover';
import { Totals } from '@/components/totals';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBag } from '@/server/shop';
import { languageOf } from '@/server/words';
import { Alert, buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/bag', title: t('bag.title'), isPrivate: true });
};

export default async function BagPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const bag = await getBag(lang);
  if (!bag.length)
    return (
      <Empty icon={<ShoppingBag />} title={t('bag.empty')} text={t('bag.emptyText')} className="py-28">
        <Link href={to(lang, '/books')} className={buttonLook({ size: 'lg' })}>
          {t('home.browse')}
        </Link>
      </Empty>
    );
  const isShort = bag.some(({ book, quantity }) => quantity > book.stock);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl">{t('bag.title')}</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ul className="border-t-2 border-fg">
          {bag.map(({ book, quantity }) => (
            <li key={book.id} className="flex gap-4 border-b border-border py-5">
              <Link
                href={to(lang, `/books/${book.slug}`)}
                tabIndex={-1}
                aria-hidden="true"
                className="w-20 shrink-0 self-start shadow-raised"
              >
                <Cover book={book} />
              </Link>
              <div className="flex min-w-0 grow flex-col gap-1">
                <Link
                  href={to(lang, `/books/${book.slug}`)}
                  className="w-fit rounded-sm text-lg font-semibold underline-offset-4 focus-ring hover:underline"
                >
                  {book.title}
                </Link>
                <p className="text-fg-muted">{book.author}</p>
                {quantity > book.stock && (
                  <p className="text-base font-medium text-danger">{t('bag.short', { count: book.stock })}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <Quantity book={book.id} title={book.title} quantity={quantity} max={Math.min(book.stock, 9)} />
                  <p className="text-lg font-semibold tabular-nums">{formats.money(book.price * quantity)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="flex flex-col gap-5 rounded-lg bg-surface p-6 lg:sticky lg:top-20">
          <Totals lang={lang} subtotal={bag.reduce((sum, { book, quantity }) => sum + book.price * quantity, 0)} />
          {isShort ? (
            <Alert tone="danger">{t('errors.soldOut')}</Alert>
          ) : (
            <Link href={to(lang, '/checkout')} className={buttonLook({ size: 'lg' })}>
              {t('bag.checkout')}
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
