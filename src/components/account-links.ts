import { Bookmark, Package, type LucideIcon } from 'lucide-react';

/** A person's own pages. */
export const ACCOUNT_LINKS: { path: string; label: string; Icon: LucideIcon }[] = [
  { path: '/orders', label: 'account.orders', Icon: Package },
  { path: '/saved', label: 'account.saved', Icon: Bookmark },
];
