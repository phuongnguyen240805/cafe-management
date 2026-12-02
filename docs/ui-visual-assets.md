# Cafe visual refresh

The customer journey uses warm editorial photography, scroll reveals, image zoom on hover, a short hero entrance and cart feedback. System motion preferences disable animation. Motion does not loop indefinitely. Operational cards retain the shared reveal and focus treatment.

## Images

- `frontend/public/images/cafe-hero.webp`: generated using the built-in image_gen tool, then encoded to WebP (1536 × 1024, approximately 261 KB).
- `frontend/public/images/coffee-ritual.jpg`: https://images.unsplash.com/photo-1442512595331-e89e73853f31
- `frontend/public/images/coffee-table.jpg`: https://images.unsplash.com/photo-1495474472287-4d71bcdd2085
- `frontend/public/images/coffee-moment.jpg`: https://images.unsplash.com/photo-1509042239860-f550ce710b93

The three Unsplash images were already referenced by the About page. Local copies now serve the homepage, route banners and About page. Photos are illustrative; no menu inventory or product availability is invented.

## Final generation prompt

Use case: photorealistic-natural. Asset type: hero photograph for a warm cream and espresso brown cafe ordering website. Create one editorial still life photograph, landscape 3:2 composition. A beautiful ceramic cup with detailed rosetta latte art on a saucer, flaky croissant on small plate, linen napkin, a few coffee beans, warm travertine cafe table, soft late afternoon sunlight from the upper left and organic window shadows. Close three quarter overhead camera, tactile ceramic and pastry details, rich coffee brown and soft cream palette with muted olive accents, calm but inviting, refined independent coffee shop aesthetic. Main cup centered slightly right, subjects fully inside frame. No text, no logos, no people, no watermarks. This is illustrative cafe imagery.

## Validation

Production Vite build; browser smoke checks at desktop and 390px mobile; search, clearing search, adding a product twice, stock-disabled button and broken image fallback with isolated browser fixtures; reduced-motion visibility and animation checks. Browser fixtures do not change the database.
