import 'server-only';

import { cache } from 'react';

import { type Book, bookOf } from '@/lib/books';
import type { Lang } from '@/lib/lang';

import { supabase } from './supabase';
import { getUser } from './user';

export const getBooks = cache(async (lang: Lang): Promise<Book[]> => {
  const { data, error } = await (await supabase()).from('books').select('*').order('place');
  if (error) throw error;
  return data.map((row) => bookOf(row, lang));
});

export type BagItem = { book: Book; quantity: number };
/** What the person has put in their bag, oldest first. */
export const getBag = cache(async (lang: Lang): Promise<BagItem[]> => {
  if (!(await getUser())) return [];
  const client = await supabase();
  const [books, { data, error }] = await Promise.all([
    getBooks(lang),
    client.from('bag_items').select('book_id, quantity').order('added_at'),
  ]);
  if (error) throw error;
  return data.flatMap(({ book_id: id, quantity }) => {
    const book = books.find((each) => each.id === id);
    return book ? [{ book, quantity }] : [];
  });
});

/** The ids of the books kept for later, newest first. */
export const getSaved = cache(async (): Promise<string[]> => {
  if (!(await getUser())) return [];
  const { data, error } = await (
    await supabase()
  )
    .from('saved')
    .select('book_id')
    .order('saved_at', { ascending: false });
  if (error) throw error;
  return data.map(({ book_id: id }) => id);
});

const ORDER = '*, order_items(book_id, quantity, price)' as const;
export const getOrders = async () => {
  const { data, error } = await (
    await supabase()
  )
    .from('orders')
    .select(ORDER)
    .order('placed_at', { ascending: false });
  if (error) throw error;
  return data;
};
export const getOrder = cache(async (number: string) => {
  if (!/^\d{1,9}$/.test(number)) return null;
  const { data, error } = await (
    await supabase()
  )
    .from('orders')
    .select(ORDER)
    .eq('number', Number(number))
    .maybeSingle();
  if (error) throw error;
  return data;
});
