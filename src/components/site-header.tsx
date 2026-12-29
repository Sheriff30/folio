import type { ReactNode } from 'react';
import Link from 'next/link';
import { Bookmark, Search, ShoppingBag } from 'lucide-react';

import { type Lang, to } from '@/lib/lang';
import { getBag, getSaved } from '@/server/shop';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

const Counted = ({
  href,
  label,
  count,
  children,
}: {
  href: string;
  label: string;
  count: number;
  children: ReactNode;
}) => (
  <Link
    href={href}
    aria-label={label}
    title={label}
    className="relative flex size-10 items-center justify-center rounded-md focus-ring hover:bg-hover [&>svg]:size-5"
  >
    {children}
    {count > 0 && (
      <span
        key={count}
        className="absolute end-0 top-0 flex h-5 min-w-5 animate-in items-center justify-center rounded-full bg-accent px-1 text-2xs font-bold text-accent-fg tabular-nums zoom-in-50"
      >
        {count}
      </span>
    )}
  </Link>
);

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const [user, bag, saved] = await Promise.all([getUser(), getBag(lang), getSaved()]);
  const inBag = bag.reduce((sum, { quantity }) => sum + quantity, 0);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <a href="#main" className="sr-only z-50 rounded-md bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:px-6">
        <Logo lang={lang} name={t('site.name')} />
        <nav aria-label={t('site.main')} className="flex items-center max-md:order-4 md:ms-4">
          <Link
            href={to(lang, '/books')}
            className="rounded-md px-3 py-2 text-md font-medium text-fg focus-ring hover:bg-hover max-md:ps-0"
          >
            {t('nav.books')}
          </Link>
          <Link
            href={to(lang, '/books?genre=children')}
            className="rounded-md px-3 py-2 text-md font-medium whitespace-nowrap text-fg focus-ring hover:bg-hover"
          >
            {t('nav.children')}
          </Link>
        </nav>
        <search aria-label={t('shelf.find')} className="ms-auto max-lg:hidden">
          <form action={to(lang, '/books')} className="relative">
            <Search aria-hidden="true" className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
            <input
              type="search"
              name="q"
              aria-label={t('shelf.search')}
              placeholder={t('shelf.search')}
              className="h-10 w-60 rounded-full border focus-ring-input border-border-strong bg-surface ps-9 pe-4 text-base text-fg placeholder:text-fg-muted"
            />
          </form>
        </search>
        <div className="flex items-center max-lg:ms-auto">
          <Counted href={to(lang, '/saved')} label={t('saved.open', { count: saved.length })} count={saved.length}>
            <Bookmark aria-hidden="true" />
          </Counted>
          <Counted href={to(lang, '/bag')} label={t('bag.open', { count: inBag })} count={inBag}>
            <ShoppingBag aria-hidden="true" />
          </Counted>
          <div className="ms-2">
            <AccountMenu user={user} />
          </div>
        </div>
        <div className="flex items-center max-md:order-5 max-md:ms-auto">
          <LanguageLink />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
