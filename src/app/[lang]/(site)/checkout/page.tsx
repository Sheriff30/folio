import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { placeOrder } from '@/actions/shop';
import { HiddenFields } from '@/components/auth-heading';
import { Totals } from '@/components/totals';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBag } from '@/server/shop';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { ActionForm, Field, SubmitButton, TextField } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/checkout', title: t('checkout.title'), isPrivate: true });
};

export default async function CheckoutPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [bag, user] = await Promise.all([getBag(lang), getUser()]);
  if (!bag.length) redirect(to(lang, '/bag'));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl">{t('checkout.title')}</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ActionForm action={placeOrder} className="grid gap-5 sm:grid-cols-2">
          <HiddenFields lang={lang} />
          <Field
            name="name"
            label={t('checkout.name')}
            autoComplete="name"
            dir="auto"
            required
            defaultValue={user?.name}
          />
          <Field
            name="phone"
            type="tel"
            label={t('checkout.phone')}
            autoComplete="tel"
            dir="ltr"
            required
            hint={t('checkout.phoneHint')}
          />
          <Field
            name="address"
            label={t('checkout.address')}
            autoComplete="street-address"
            dir="auto"
            required
            className="sm:col-span-2"
          />
          <Field
            name="city"
            label={t('checkout.city')}
            autoComplete="address-level2"
            dir="auto"
            required
            className="sm:col-span-2"
          />
          <TextField
            name="card"
            label={t('checkout.card')}
            hint={t('checkout.cardHint')}
            dir="auto"
            rows={3}
            maxLength={200}
            className="sm:col-span-2"
          />
          <div className="flex flex-col items-start gap-3 sm:col-span-2">
            <SubmitButton size="lg">{t('checkout.submit')}</SubmitButton>
            <p className="text-fg-muted">{t('checkout.pay')}</p>
          </div>
        </ActionForm>
        <aside className="flex flex-col gap-5 rounded-lg bg-surface p-6 max-lg:order-first lg:sticky lg:top-20">
          <ul className="flex flex-col gap-2 text-md">
            {bag.map(({ book, quantity }) => (
              <li key={book.id} className="flex justify-between gap-4">
                <span>
                  {quantity > 1 && <span className="text-fg-muted">{formats.number(quantity)} × </span>}
                  {book.title}
                </span>
                <span className="tabular-nums">{formats.money(book.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <Totals lang={lang} subtotal={bag.reduce((sum, { book, quantity }) => sum + book.price * quantity, 0)} />
        </aside>
      </div>
    </div>
  );
}
