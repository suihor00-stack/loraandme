# Lora & Me

A personal, simple, confident website for an affordable everyday jewelry brand serving Malaysia and Singapore.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

The current scope includes an immersive four-section homepage, separate Gift guide, searchable category shop, and product details with pairings. Checkout remains a disconnected preview until the user confirms the real ordering setup.

Homepage has only four sections: (1) full-screen worn-jewelry hero with the large uploaded ivory logo, "Jewellery for being you." and "Open my drawer"; (2) "Inside my drawer" with a placeholder drawer photo, 5–6 shoppable hotspots and a horizontal product row/Shop all; (3) deep-olive chat-style "Where are you going today?" quiz; (4) a large short handwritten-feel Lora quote and one-line email signup, then the footer. Vary widths and use asymmetry rather than repeated centered grids. Moments and Reviews stay retained but hidden.

The drawer has a numbered, priced product list to the right on desktop and below the photo on mobile. Hover/focus synchronizes list and hotspot highlights; clicking either opens the same product card. Hotspots use small, subtly pulsing ivory dots with accessible hit targets. Label the horizontal row "Lora's picks" with "Shop all". The chat panel takes at least 60% of its desktop layout: use 17–18px conversation text, warm ivory (#F8F1E6) espresso-text Lora bubbles with a small round avatar, butter yellow (#F5E5A8) reply pills with plum text, and right-aligned butter yellow chosen replies.

Never reuse the same photo twice on the homepage. The drawer image is a clearly identified placeholder until the user's own photo is supplied. Hotspots must work by hover/focus on desktop and tap on mobile, showing name, current-currency price and Add to bag. The chat offers Work / Date / Coffee with friends / Gift; non-gift choices show typing dots for about one second followed by a short reply and three product cards. Gift routes to Gift guide. Use subtle fade/slide scroll animations, not bouncing, and test hotspots/chat on a phone viewport.

## User preferences

- Preserve the supplied logo shapes and proportions, never recreating them with fonts or CSS. The user explicitly requested color-only variants for the new palette: plum on light backgrounds and ivory or butter yellow on plum; keep original uploaded files untouched. Keep fixed-height, auto-width sizing and clear space of at least half the logo height for header/footer logos. The full-screen hero uses the ivory logo at about 60% of screen width with its original aspect ratio. Reveal the filled artwork with a hidden animated centre-line pen mask over about 2.5 seconds: lora, then &, then me, then the period. Never animate the filled outline itself; fall back to a smooth left-to-right reveal if necessary. Show the complete logo instantly for reduced motion. Hide the small header logo while the hero is visible, then show it in the solid scrolling header.
- Preserve the immersive, personal-space feeling. The brand rule is “look like a boutique, talk like a best friend.” Warmth must come from content and interaction, not decoration. It is not a sweet little-sister brand.
- The style must feel refined, established and trustworthy for customers in Malaysia and Singapore. Current palette: Warm Ivory (#F8F1E6) main background (~50%); Burgundy Plum (#66364D) replacing olive everywhere (~30%), including chat, primary buttons, newsletter, footer and light-background logo; Butter Yellow (#F5E5A8, ~12%) only behind the note text block and as accents/hover/tags/reply bubbles, never behind product photos; Espresso Brown (#3D2C29) for body text/details. Preserve layout, sections, fonts and features during palette changes. Normal text must meet WCAG AA (4.5:1); use ivory or butter yellow on plum.
- Use Satoshi medium/bold for headings and navigation, Satoshi regular for body, and Instrument Serif italic for only 1–2 key words per heading. Remove most small uppercase tracked labels. Use generous whitespace, clean grids and neutral natural-light close-ups on different skin tones. No hearts, emoji, doodles, tilted photos, polaroids, bouncing, or automatic pop-ups.
- Make the experience conversational with an occasion quiz, revealable Lora notes, product pairings, honest fit information, a recipient/budget/occasion gift helper with optional handwritten card, inline add-to-bag feedback, “Ask me anything” contact, and “Letters from Lora.”
- Write confident, minimal first-person copy from Lora, not cute or sisterly. Hero line: “Jewellery for being you.” Hero button: “Open my drawer”.
- Most customers will visit from Instagram or TikTok on their phones. Support RM / SGD display with editable sample products around RM 19–89.
- The horizontal homepage product row shows only photo, name and price; shopping actions are available through drawer hotspots, chat recommendations and product pages. Materials, hypoallergenic, water/tarnish resistance, size/length and Lora's note remain on product pages. Until real catalog data is supplied these are sample specs, not verified product claims.
- Keep Shop navigation with All, Necklaces, Earrings, Rings and Bracelets; Gift guide; Our story; FAQ; and search next to the bag. Header logos are 20% larger than the original 40px mobile/52px desktop sizing, preserving proportions and clear space.
- Preserve the footer's MY/SG policy context, planned payment methods and SSM registration placeholder without adding a fifth homepage section. Keep sample reviews hidden; do not present them as real or planned payments as integrated.
- The supplied brief leaves WhatsApp number, checkout provider, and multilingual support undecided. Do not invent these details or present preview forms as live services.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
