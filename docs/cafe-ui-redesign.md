# Café storefront redesign — 13 December 2026

## References and design direction

- Kedimuse PrimaryLayout and home sections: https://github.com/phuongnguyen240805/kedimuse-fe/blob/main/src/platform/shell/PrimaryLayout.tsx — reusable shell, independent page sections, responsive navigation, order progress.
- Blue Bottle: https://bluebottlecoffee.com/us/eng — product discovery, café experience and short purchase calls to action.
- % Arabica: https://arabica.com/ — prominent café photography, clear brand story and concise navigation.

The implementation uses the existing Leaxie identity, existing local illustrative photography and real API products. It does not copy reference branding, imagery or business claims.

## Implemented

- SiteLayout owns semantic main content, navigation, footer and customer assistant; operational routes retain their existing screens.
- Warm paper/espresso/olive palette, editorial serif headings, quiet borders and more consistent spacing.
- Home: photo hero, three mood links to filtered menus, menu, café story and ordering instructions.
- Accessible mobile navigation with expanded state, Escape closing, focus return and automatic closing on navigation.
- Menu: URL-backed category/search state, loading/empty/error states, stock-aware buttons and add feedback. Categories are discovery shortcuts inferred from product names/descriptions, not verified ingredient classifications.
- Cart/checkout progress indicator; consistent route banners.
- Single entrance animations, scroll reveals, image hover and bag count feedback; reduced motion disables movement.
- Product imagery comes from the API; existing local illustrative fallback is labeled.

## Scope

Backend pricing, order authorization, payment integration and stock transactions are unchanged. This design work does not resolve the backend risks identified in the project review. No fabricated address, opening hours, rating, reviews or sales statistics were added.

## Validation

- Frontend production build passed.
- Browser checks with controlled product fixtures passed across 7 routes at 320, 390, 768, 1024 and 1440 px: no horizontal overflow and one H1 per page.
- Mobile navigation, Escape/focus return, filters, URL state, search/reset, sold-out controls, repeated add with stock cap, cart navigation, reduced-motion visibility and API failure feedback passed. No JavaScript page errors.
- Read-only check of the existing Docker API returned HTTP 200 with 4 products.
- Browser results and fixture script are local in tmp/cafe-review.json and tmp/cafe-review.cjs. No checkout/order submission was performed.

- Updated the frontend Docker service and verified the production UI at http://localhost:8080 with 4 real API products, no broken images and no JavaScript page errors. Verified CTA text/background contrast colors. Captured desktop, mobile and menu previews in tmp/.

## Typography update

Noto Sans and Noto Serif variable fonts are served locally from frontend/public/fonts, including Vietnamese, Latin and extended Latin in regular/italic styles. Licenses are distributed alongside the font files. Remote Google Font imports were removed. Browser checks confirm Vietnamese glyph font loading, no external font requests and no horizontal overflow at 320/390/768/1440 px.
