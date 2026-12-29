import Link from 'next/link';

import { GENRES } from '@/lib/books';
import { type Lang, to } from '@/lib/lang';
import { languageOf } from '@/server/words';

export async function SiteFooter({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  return (
    <footer className="mt-auto bg-[#14213d] text-[#eef1fb]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-[2fr_1fr_1fr] sm:px-6">
        <div className="flex max-w-sm flex-col gap-3">
          <p className="font-display text-3xl text-[#ffd13b]">{t('site.name')}</p>
          <p className="text-md">{t('footer.about')}</p>
          <p className="text-sm text-[#a3adca]">{t('footer.sample')}</p>
        </div>
        <nav aria-label={t('home.shelves')} className="flex flex-col items-start gap-1 text-md">
          {GENRES.map((genre) => (
            <Link
              key={genre}
              href={to(lang, `/books?genre=${genre}`)}
              className="rounded-sm py-1 focus-ring hover:text-[#ffd13b]"
            >
              {t(`genre.${genre}`)}
            </Link>
          ))}
        </nav>
        <dl className="flex flex-col gap-4 text-md">
          <div>
            <dt className="text-[#a3adca]">{t('footer.hours')}</dt>
            <dd>{t('footer.hoursText')}</dd>
          </div>
          <div>
            <dt className="text-[#a3adca]">{t('footer.where')}</dt>
            <dd>{t('footer.whereText')}</dd>
          </div>
        </dl>
      </div>
      <p lang="en" dir="ltr" className="mx-auto max-w-7xl px-4 pb-6 text-center text-base">
        Made with love by Sherif Fouad
      </p>
    </footer>
  );
}
