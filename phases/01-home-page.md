# Phase 01 - Home Page

## Source

- `Design/Melano - Luxury Cosmetics Home/code.html`
- `Design/Melano - Luxury Cosmetics Home/screen.png`

## Route

`/`

## Goal

Build the storefront landing page that introduces MILANO, highlights curated categories, new arrivals, seasonal offers, and newsletter signup.

## Layout Scope

- Fixed RTL storefront navigation with logo, category links, search, wishlist, cart, and account actions.
- Full-screen editorial hero with luxury cosmetics imagery, headline, supporting copy, and primary CTA.
- Curated collection tiles: skincare, makeup, perfume.
- New arrivals product grid using reusable `ProductCard`.
- Limited holiday collection banner.
- Seasonal offers section.
- Newsletter/private circle signup section.
- Shared storefront footer.

## Components Needed

- `StorefrontLayout`
- `HeroBanner`
- `CategoryTile`
- `ProductCard`
- `PromoBanner`
- `NewsletterSignup`
- `Footer`

## Data Needed

- Featured categories.
- New arrival products.
- Seasonal offer products.
- Hero and promo image metadata.

## Interactions

- Product card hover reveals quick-buy action.
- Category tiles link to filtered collection routes.
- Wishlist/cart/account icons route to their pages.
- Search input accepts text and can route to collection with query later.
- Newsletter form validates required email.

## Acceptance Criteria

- Desktop and mobile match the reference hierarchy and RTL layout.
- Product cards reuse the same component planned for collection and related products.
- Hero and promo imagery preserve luxury/editorial spacing and contrast.
- Page has no Vite scaffold content left.
