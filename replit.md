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

The current scope includes the homepage, occasion quiz, gift helper, and product details with pairings. Checkout remains a disconnected preview until the user confirms the real ordering setup.

## User preferences

- Use the supplied logo files as-is, never recreating them with fonts or CSS or changing their colors, shape, or proportions. Keep fixed-height, auto-width sizing and clear space of at least half the logo height.
- Preserve the immersive, personal-space feeling. The brand rule is “look like a boutique, talk like a best friend.” Warmth must come from content and interaction, not decoration. It is not a sweet little-sister brand.
- The style must feel refined, established and trustworthy for customers in Malaysia and Singapore. Use ivory (#F7F3EE) for about 70% of the page, espresso (#2E2622) for text, deep olive (#4A4D32) for primary buttons, marquee and one full-width quiz highlight, olive (#6B6E4A) for hover/details, and olive mist (#E6E4D6) for the gift helper/light sections. Champagne (#B8976A) is only for thin lines and small icons.
- Use Satoshi medium/bold for headings and navigation, Satoshi regular for body, and Instrument Serif italic for only 1–2 key words per heading. Remove most small uppercase tracked labels. Use generous whitespace, clean grids and neutral natural-light close-ups on different skin tones. No hearts, emoji, doodles, tilted photos, polaroids, bouncing, or automatic pop-ups.
- Make the experience conversational with an occasion quiz, revealable Lora notes, product pairings, honest fit information, a recipient/budget/occasion gift helper with optional handwritten card, inline add-to-bag feedback, “Ask me anything” contact, and “Letters from Lora.”
- Write confident, minimal first-person copy from Lora, not cute or sisterly. Hero: “Little pieces, everyday you.” Supporting line: “Pieces I wear, chosen for women who know what they like.”
- Most customers will visit from Instagram or TikTok on their phones. Support RM / SGD display with editable sample products around RM 19–89.
- Product cards and details must clearly show material, hypoallergenic, water/tarnish resistance, and size/length. Until real catalog data is supplied these are sample specs, not verified product claims.
- Include the requested MY/SG trust bar, explicitly placeholder reviews, gift packaging, planned payment methods, and an SSM registration placeholder. Do not present sample reviews as real or planned payments as integrated.
- The supplied brief leaves WhatsApp number, checkout provider, and multilingual support undecided. Do not invent these details or present preview forms as live services.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
