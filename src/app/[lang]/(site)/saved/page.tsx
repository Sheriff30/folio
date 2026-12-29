import type { Metadata } from 'next';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';

import { BookGrid } from '@/components/book-card';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getBooks, getSaved } from '@/server/shop';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/saved', title: t('saved.title'), isPrivate: true });
};

export default async function SavedPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const [books, saved] = await Promise.all([getBooks(lang), getSaved()]);
  const kept = saved.flatMap((id) => books.find((book) => book.id === id) ?? []);
  if (!kept.length)
    return (
      <Empty icon={<Bookmark />} title={t('saved.empty')} text={t('saved.emptyText')} className="py-28">
        <Link href={to(lang, '/books')} className={buttonLook({ size: 'lg' })}>
          {t('home.browse')}
        </Link>
      </Empty>
    );
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 font-display text-4xl">{t('saved.title')}</h1>
      <BookGrid books={kept} lang={lang} />
    </div>
  );
}
