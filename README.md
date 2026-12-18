# OHIRAA storefront

Next.js App Router implementation of the OHIRAA homepage. Original Figma assets and locally hosted design fonts are under `public/assets`.

## Development

```sh
npm ci
npm run dev
```

## Validation

```sh
npm run lint
npm run build
```

Destination pages for collections and other unfinished routes are explicit placeholders until their Figma screens and catalogue data are supplied. Search results, account, wishlist, cart, checkout, and newsletter submission need their approved product data and Supabase operations before they can be enabled. `.env.example` lists the expected Supabase variables; no credentials are included.
