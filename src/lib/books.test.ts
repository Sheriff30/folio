import { describe, expect, it } from 'vitest';

import { type Book, bookOf, deliveryFor, findBooks, plain, readSearch, searchPath, stepOf } from './books';

const row = {
  id: '1',
  slug: 'salt',
  title_en: 'Salt and Iron',
  title_ar: 'ملح وحديد',
  author_en: 'Idris Vale',
  author_ar: 'إدريس فايل',
  genre: 'novels',
  price: 1450,
  pages: 268,
  year: 2019,
  stock: 3,
  art: 'waves',
  colours: ['#000000'],
  spine: 40,
  blurb_en: 'b',
  blurb_ar: 'ب',
  opening_en: 'o',
  opening_ar: 'ا',
  note_en: null,
  note_ar: null,
};
const salt = bookOf(row, 'en');
const bear: Book = {
  ...salt,
  id: '2',
  slug: 'bear',
  genre: 'children',
  price: 900,
  pages: 40,
  year: 2021,
  known: plain('The Bear الدب'),
};
const all = { q: '', genre: null, sort: 'shop' } as const;

describe('finding a book', () => {
  it('reads it in the language of the page, and finds it in either', () => {
    expect(bookOf(row, 'ar').title).toBe('ملح وحديد');
    expect(findBooks([salt, bear], { ...all, q: 'IRON salt' })).toEqual([salt]);
    expect(findBooks([salt, bear], { ...all, q: 'ادريس' })).toEqual([salt]);
    expect(findBooks([salt, bear], { ...all, q: 'nothing' })).toEqual([]);
  });
  it('sorts and keeps to a shelf', () => {
    expect(findBooks([salt, bear], { ...all, sort: 'cheap' })[0]).toBe(bear);
    expect(findBooks([salt, bear], { ...all, sort: 'new' })[0]).toBe(bear);
    expect(findBooks([salt, bear], { ...all, genre: 'novels' })).toEqual([salt]);
  });
  it('takes only what it knows from an address', () => {
    expect(readSearch({ q: ' x ', genre: 'evil', sort: ['a'] })).toEqual({ q: 'x', genre: null, sort: 'shop' });
    expect(searchPath({ q: 'x', genre: null, sort: 'shop' }, { genre: 'novels' })).toBe('/books?q=x&genre=novels');
    expect(searchPath(all, {})).toBe('/books');
  });
});

describe('an order', () => {
  it('goes free from forty dollars', () => {
    expect([deliveryFor(3999), deliveryFor(4000)]).toEqual([390, 0]);
  });
  it('moves along with time', () => {
    const at = '2027-01-01T00:00:00Z';
    const after = (hours: number) => stepOf(at, Date.parse(at) + hours * 3_600_000);
    expect([after(0), after(3), after(21), after(100)]).toEqual([0, 1, 2, 3]);
  });
});
