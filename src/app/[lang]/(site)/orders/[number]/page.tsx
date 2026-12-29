import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';

import { Cover } from '@/components/cover';
import { Totals } from '@/components/totals';
import { stepOf, STEPS } from '@/lib/books';
import { cn } from '@/lib/cn';
import { metadataOf } from '@/server/metadata';
import { getBooks, getOrder } from '@/server/shop';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; number: string }>; searchParams: Promise<{ new?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  const { number } = await params;
  return metadataOf({ lang, path: `/orders/${number}`, title: t('orders.one', { number }), isPrivate: true });
};

export default async function OrderPage({ params, searchParams }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const { number } = await params;
  await requireUser(lang, `/orders/${number}`);
  const [order, books] = await Promise.all([getOrder(number), getBooks(lang)]);
  if (!order) notFound();
  const at = stepOf(order.placed_at, new Date().getTime());
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="rounded-lg bg-window p-6 text-window-fg sm:p-10">
        <h1 className="font-display text-4xl text-balance">
          {(await searchParams).new
            ? t('orders.thanks', { name: order.name.split(' ')[0] ?? '' })
            : t('orders.one', { number })}
        </h1>
        <p className="mt-2 text-lg">{t('orders.about', { number, date: formats.date(order.placed_at) })}</p>
        <ol className="mt-8 grid gap-4 sm:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step}
              aria-current={index === at ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2.5 border-window-fg text-md sm:border-t-4 sm:pt-3',
                index > at && 'sm:border-dotted',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-window-fg',
                  index <= at && 'bg-window-fg text-window',
                )}
              >
                {index <= at && <Check className="size-3.5" />}
              </span>
              <span className={cn(index === at && 'font-bold')}>{t(`step.${step}`)}</span>
            </li>
          ))}
        </ol>
      </header>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <ul className="flex flex-col gap-4">
          {order.order_items.map(({ book_id: id, quantity, price }) => {
            const book = books.find((each) => each.id === id);
            return (
              book && (
                <li key={id} className="flex items-center gap-4">
                  <div aria-hidden="true" className="w-14 shrink-0 shadow-raised">
                    <Cover book={book} />
                  </div>
                  <div className="grow">
                    <p className="text-md font-semibold">{book.title}</p>
                    <p className="text-fg-muted">{t('orders.copies', { count: quantity })}</p>
                  </div>
                  <p className="text-md tabular-nums">{formats.money(price * quantity)}</p>
                </li>
              )
            );
          })}
        </ul>
        <div className="flex flex-col gap-6 rounded-lg bg-surface p-6">
          <Totals lang={lang} subtotal={order.subtotal} delivery={order.delivery} />
          <div>
            <h2 className="text-sm text-fg-muted">{t('orders.to')}</h2>
            <p className="text-md break-words">
              <bdi>{order.name}</bdi>
              <br />
              <bdi>{order.address}</bdi>
              <br />
              <bdi>{order.city}</bdi>
            </p>
          </div>
          {order.card && (
            <div>
              <h2 className="text-sm text-fg-muted">{t('checkout.card')}</h2>
              <p className="text-md break-words">
                <bdi>{order.card}</bdi>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
