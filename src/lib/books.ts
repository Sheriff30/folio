import type { Lang } from './lang';

export const GENRES = ['novels', 'mystery', 'science', 'history', 'cooking', 'children'] as const;
export type Genre = (typeof GENRES)[number];
export const SORTS = ['shop', 'new', 'cheap', 'short'] as const;
export type Sort = (typeof SORTS)[number];

/** A book, in the page's language. */
export type Book = {
  id: string;
  slug: string;
  title: string;
  author: string;
  genre: Genre;
  price: number;
  pages: number;
  year: number;
  stock: number;
  art: string;
  colours: string[];
  spine: number;
  blurb: string;
  opening: string;
  note: string | null;
  /** Its title and author in both languages, for searching. */
  known: string;
};

/** Free from here on. The database has the last word (`place_order`). */
export const FREE_DELIVERY_FROM = 4000;
export const DELIVERY = 390;
export const deliveryFor = (subtotal: number) => (subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY);

/** Without case, accents, or the marks and letter forms that Arabic writers leave out. */
export const plain = (text: string) =>
  text
    .normalize('NFKD')
    .replaceAll(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
    .replaceAll(/[أإآ]/g, 'ا')
    .replaceAll('ة', 'ه')
    .replaceAll('ى', 'ي')
    .replaceAll('’', "'")
    .toLowerCase();

export type Search = { q: string; genre: Genre | null; sort: Sort };
type Params = Record<string, string | string[] | undefined>;
const one = <T extends string>(value: unknown, of: readonly T[]) => of.find((each) => each === value) ?? null;

export const readSearch = ({ q, genre, sort }: Params): Search => ({
  q: (typeof q === 'string' ? q : '').trim().slice(0, 80),
  genre: one(genre, GENRES),
  sort: one(sort, SORTS) ?? 'shop',
});

const ORDER: Record<Sort, (a: Book, b: Book) => number> = {
  shop: () => 0,
  new: (a, b) => b.year - a.year,
  cheap: (a, b) => a.price - b.price,
  short: (a, b) => a.pages - b.pages,
};

export const findBooks = (books: Book[], { q, genre, sort }: Search) => {
  const asked = plain(q).split(/\s+/).filter(Boolean);
  return books
    .filter((book) => (!genre || book.genre === genre) && asked.every((word) => book.known.includes(word)))
    .sort(ORDER[sort]);
};

/** The address of the shelf with something about it changed. */
export const searchPath = (search: Search, change: Partial<Search>) => {
  const { q, genre, sort } = { ...search, ...change };
  const params = new URLSearchParams({
    ...(q && { q }),
    ...(genre && { genre }),
    ...(sort !== 'shop' && { sort }),
  }).toString();
  return `/books${params && `?${params}`}`;
};

/** How far an order has got. It is a sample shop, so time does the work. */
export const STEPS = ['placed', 'packed', 'posted', 'delivered'] as const;
const HOURS = [0, 2, 20, 68];
export const stepOf = (placedAt: string, now: number) =>
  HOURS.findLastIndex((hours) => now >= Date.parse(placedAt) + hours * 3_600_000);

type Row = {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  author_en: string;
  author_ar: string;
  genre: string;
  price: number;
  pages: number;
  year: number;
  stock: number;
  art: string;
  colours: string[];
  spine: number;
  blurb_en: string;
  blurb_ar: string;
  opening_en: string;
  opening_ar: string;
  note_en: string | null;
  note_ar: string | null;
};
export const bookOf = (row: Row, lang: Lang): Book => ({
  id: row.id,
  slug: row.slug,
  title: row[`title_${lang}`],
  author: row[`author_${lang}`],
  genre: one(row.genre, GENRES) ?? 'novels',
  price: row.price,
  pages: row.pages,
  year: row.year,
  stock: row.stock,
  art: row.art,
  colours: row.colours,
  spine: row.spine,
  blurb: row[`blurb_${lang}`],
  opening: row[`opening_${lang}`],
  note: row[`note_${lang}`],
  known: plain([row.title_en, row.title_ar, row.author_en, row.author_ar].join(' ')),
});
