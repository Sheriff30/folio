import type { MetadataRoute } from 'next';

import { GENRES } from '@/lib/books';
import { LANGS, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { getBooks } from '@/server/shop';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getBooks('en');
  const paths = [
    '/',
    '/books',
    ...GENRES.map((genre) => `/books?genre=${genre}`),
    ...books.map(({ slug }) => `/books/${slug}`),
  ];
  return paths.flatMap((path) =>
    LANGS.map((lang) => ({
      url: SITE_URL + to(lang, path),
      alternates: { languages: Object.fromEntries(LANGS.map((each) => [each, SITE_URL + to(each, path)])) },
    })),
  );
}
