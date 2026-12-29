# Folio

A neighbourhood bookshop, online: a shelf of spines to pull from, a bag, a reading list, and orders you can follow.

**Live:** https://folio-seven-hazel-21.vercel.app

## What it does

- A shelf you can reach into: each spine slides out and turns to show its cover
- Twenty invented books with covers drawn in SVG, so the title on the cover follows the language of the page
- Search in both languages at once, whatever the accents and letter forms; shelves and sorting live in the address, so a link keeps them
- A bag and a reading list from the first press, with no account: a visitor becomes a guest, and keeps everything if they sign up later
- Checkout with a card tucked inside, and an order that moves along

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- Prices, delivery and stock are worked out in one database function (`place_order`) that locks the books it sells, so the last copy can only be sold once
- Each book tells search engines its price and whether it is in stock

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `folio` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
