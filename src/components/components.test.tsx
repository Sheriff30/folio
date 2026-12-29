import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWith } from '@/testing/render';

import { AddToBag, Quantity } from './book-forms';
import { Cover } from './cover';
import { COVER_ART } from './cover-art';
import { Shelf } from './shelf';

const actions = vi.hoisted(() => ({
  addToBag: vi.fn(async () => ({ done: 'bag.added' })),
  setQuantity: vi.fn(async (_state: unknown, _form: FormData) => ({})),
  setSaved: vi.fn(),
}));
vi.mock('@/actions/shop', () => actions);

const book = {
  id: '1',
  slug: 'salt',
  title: 'Salt and Iron',
  author: 'Idris Vale',
  genre: 'novels' as const,
  price: 1450,
  pages: 268,
  year: 2019,
  stock: 3,
  art: 'waves',
  colours: ['#000000', '#ffffff'],
  spine: 40,
  blurb: '',
  opening: '',
  note: null,
  known: '',
};

describe('a book', () => {
  it('goes in the bag, and says so', async () => {
    const { person } = renderWith(<AddToBag book="1" isSoldOut={false} />);
    await person.click(screen.getByRole('button', { name: 'Add to bag' }));
    expect(await screen.findByText('It’s in your bag.')).toBeTruthy();
  });
  it('can’t be bought when there are none', () => {
    renderWith(<AddToBag book="1" isSoldOut />);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Sold out' }).disabled).toBe(true);
  });
  it('leaves the bag with its last copy, and stops at what there is', async () => {
    const { person } = renderWith(<Quantity book="1" title="Salt" quantity={1} max={1} />);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'One more of Salt' }).disabled).toBe(true);
    await person.click(screen.getByRole('button', { name: 'Take Salt out' }));
    expect(actions.setQuantity.mock.calls[0]?.[1].get('quantity')).toBe('0');
  });
  it('is a link on the shelf, named once', () => {
    renderWith(<Shelf books={[book]} lang="ar" label="Shelf" />);
    const link = screen.getByRole('link', { name: 'Salt and Iron' });
    expect(link.getAttribute('href')).toBe('/ar/books/salt');
  });
  it('has a drawing for every cover', () => {
    for (const art of Object.keys(COVER_ART)) {
      const { container, unmount } = renderWith(<Cover book={{ ...book, art }} />);
      expect(container.querySelector('svg')?.childElementCount, art).toBeGreaterThan(0);
      expect(container.innerHTML, art).not.toContain('NaN');
      unmount();
    }
  });
});
