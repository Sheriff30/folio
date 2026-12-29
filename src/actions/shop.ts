'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const FAILED = { problem: 'errors.connection' };
const aBook = z.object({ book: z.uuid() });

export const addToBag: FormAction = async (_state, form) => {
  const { data } = readForm(aBook, form);
  if (!data) return FAILED;
  await ensureUser();
  const { error } = await (await supabase()).rpc('add_to_bag', { book: data.book });
  if (error) return FAILED;
  refresh();
  return { done: 'bag.added' };
};

/** Zero takes it out. */
export const setQuantity: FormAction = async (_state, form) => {
  const { data } = readForm(aBook.extend({ quantity: z.coerce.number().int().min(0).max(9) }), form);
  if (!data) return FAILED;
  const bag = (await supabase()).from('bag_items');
  const { error } = await (data.quantity === 0
    ? bag.delete().eq('book_id', data.book)
    : bag.update({ quantity: data.quantity }).eq('book_id', data.book));
  if (error) return FAILED;
  refresh();
  return {};
};

export const setSaved: FormAction = async (_state, form) => {
  const { data } = readForm(aBook.extend({ keep: z.enum(['yes', 'no']) }), form);
  if (!data) return FAILED;
  await ensureUser();
  const saved = (await supabase()).from('saved');
  const { error } = await (data.keep === 'yes'
    ? saved.insert({ book_id: data.book })
    : saved.delete().eq('book_id', data.book));
  // Kept already, from another tab.
  if (error && error.code !== '23505') return FAILED;
  refresh();
  return { done: data.keep === 'yes' ? 'saved.added' : 'saved.removed' };
};

const REFUSED: Record<string, string> = {
  sold_out: 'errors.soldOut',
  empty_bag: 'errors.emptyBag',
  too_many: 'errors.tooMany',
};
const text = (max: number) => z.string().trim().min(1, 'errors.required').max(max, 'errors.long');

export const placeOrder: FormAction = async (_state, form) => {
  const schema = z.object({
    name: text(80),
    phone: text(30).pipe(z.string().regex(/^[+\d][\d\s()-]{4,}$/, 'errors.phone')),
    address: text(200),
    city: text(80),
    card: z.string().trim().max(200, 'errors.long'),
    lang: z.string(),
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  const { lang, ...order } = data;
  const { data: number, error } = await (await supabase()).rpc('place_order', order);
  if (error) return { problem: REFUSED[error.message] ?? 'errors.connection', values: typedIn(form) };
  // The bag in the header is empty now.
  revalidatePath('/', 'layout');
  redirect(to(isLang(lang) ? lang : DEFAULT_LANG, `/orders/${number}?new=1`));
};
