'use client';

import { Bookmark, Minus, Plus, Trash2 } from 'lucide-react';

import { addToBag, setQuantity, setSaved } from '@/actions/shop';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Button, SubmitButton } from '@/ui';

export function AddToBag({ book, isSoldOut }: { book: string; isSoldOut: boolean }) {
  const { t } = useLanguage();
  if (isSoldOut)
    return (
      <Button size="lg" disabled>
        {t('book.soldOut')}
      </Button>
    );
  return (
    <ActionForm action={addToBag}>
      <input type="hidden" name="book" value={book} />
      <SubmitButton size="lg">{t('book.add')}</SubmitButton>
    </ActionForm>
  );
}

export function SaveBook({ book, isSaved }: { book: string; isSaved: boolean }) {
  const { t } = useLanguage();
  return (
    <ActionForm action={setSaved}>
      <input type="hidden" name="book" value={book} />
      <input type="hidden" name="keep" value={isSaved ? 'no' : 'yes'} />
      <SubmitButton size="lg" variant="outline">
        <Bookmark aria-hidden="true" className={cn(isSaved && 'fill-current')} />
        {t(isSaved ? 'saved.remove' : 'saved.add')}
      </SubmitButton>
    </ActionForm>
  );
}

/** One fewer, how many, one more. The last one goes out of the bag. */
export function Quantity({
  book,
  title,
  quantity,
  max,
}: {
  book: string;
  title: string;
  quantity: number;
  max: number;
}) {
  const { t, formats } = useLanguage();
  const step = (to: number, label: string, Icon: typeof Plus, isOff = false) => (
    <ActionForm action={setQuantity} className="flex">
      <input type="hidden" name="book" value={book} />
      <input type="hidden" name="quantity" value={to} />
      <SubmitButton variant="ghost" size="icon" aria-label={label} title={label} disabled={isOff}>
        <Icon aria-hidden="true" />
      </SubmitButton>
    </ActionForm>
  );
  return (
    <div className="flex w-fit items-center rounded-md border border-border-strong">
      {step(quantity - 1, t(quantity === 1 ? 'bag.remove' : 'bag.fewer', { title }), quantity === 1 ? Trash2 : Minus)}
      <span className="w-7 text-center text-md font-semibold tabular-nums">{formats.number(quantity)}</span>
      {step(quantity + 1, t('bag.more', { title }), Plus, quantity >= max)}
    </div>
  );
}
