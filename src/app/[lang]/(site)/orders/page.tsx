import type { Metadata } from 'next';
import Link from 'next/link';
import { Package } from 'lucide-react';

import { Cover } from '@/components/cover';
import { stepOf, STEPS } from '@/lib/books';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBooks, getOrders } from '@/server/shop';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/orders', title: t('orders.title'), isPrivate: true });
};

export default async function OrdersPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  await requireUser(lang, '/orders');
  const [orders, books] = await Promise.all([getOrders(), getBooks(lang)]);
  const now = new Date().getTime();
  if (!orders.length)
    return (
      <Empty icon={<Package />} title={t('orders.empty')} text={t('orders.emptyText')} className="py-28">
        <Link href={to(lang, '/books')} className={buttonLook({ size: 'lg' })}>
          {t('home.browse')}
        </Link>
      </Empty>
    );
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl">{t('orders.title')}</h1>
      <ul className="mt-8 flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={to(lang, `/orders/${order.number}`)}
              className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-surface p-5 focus-ring transition-shadow hover:shadow-raised"
            >
              <span aria-hidden="true" className="flex -space-x-8 rtl:space-x-reverse">
                {order.order_items.slice(0, 4).map(({ book_id: id }) => {
                  const book = books.find((each) => each.id === id);
                  return book && <Cover key={id} book={book} className="w-14 shadow-raised" />;
                })}
              </span>
              <span className="flex flex-col">
                <span className="text-lg font-semibold">{t('orders.one', { number: order.number })}</span>
                <span className="text-fg-muted">{formats.date(order.placed_at)}</span>
              </span>
              <span className="ms-auto flex flex-col items-end">
                <span className="text-lg font-semibold tabular-nums">{formats.money(order.total)}</span>
                <span className="text-fg-muted">{t(`step.${STEPS[stepOf(order.placed_at, now)] ?? 'placed'}`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
