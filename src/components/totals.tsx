import { deliveryFor, FREE_DELIVERY_FROM } from '@/lib/books';
import type { Lang } from '@/lib/lang';
import { languageOf } from '@/server/words';

type Props = { lang: Lang; subtotal: number; delivery?: number };

/** What it comes to. */
export async function Totals({ lang, subtotal, delivery = deliveryFor(subtotal) }: Props) {
  const { t, formats } = await languageOf(Promise.resolve({ lang }));
  const missing = FREE_DELIVERY_FROM - subtotal;
  const rows = [
    ['bag.subtotal', formats.money(subtotal)],
    ['bag.delivery', delivery ? formats.money(delivery) : t('bag.free')],
  ];
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2 text-md">
        {rows.map(([label = '', value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-fg-muted">{t(label)}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3 font-semibold">
          <dt>{t('bag.total')}</dt>
          <dd className="font-display text-2xl tabular-nums">{formats.money(subtotal + delivery)}</dd>
        </div>
      </dl>
      {delivery > 0 && missing > 0 && (
        <p className="text-sm text-fg-muted">{t('bag.missing', { money: formats.money(missing) })}</p>
      )}
    </div>
  );
}
