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

The first delivery is the homepage and its visual foundations for review. Do not expand into full shop, product, story, FAQ, or checkout pages until the user approves the look.

## User preferences

- Keep the homepage layout and section structure and its immersive, personal-space feeling. The brand is “personal, simple and confident,” like a stylish woman's own curated space, not a sweet little sister.
- The style must feel editorial, calm, refined, established and trustworthy for customers in Malaysia and Singapore. Use ivory (#F7F3EE), sand/greige (#E8DFD4), espresso (#2E2622), and champagne (#B8976A) only as a fine accent; little or no blush.
- Use larger elegant serif headings, generous whitespace, small uppercase tracked labels, clean grids and neutral natural-light close-ups. No hearts, sparkles, doodles, tilted photos or polaroid frames. Handwriting only once or twice, such as Lora's signature.
- Write confident, minimal first-person copy from Lora, not cute or sisterly. Hero: “Little pieces, everyday you.” Supporting line: “Pieces I wear, chosen for women who know what they like.”
- Most customers will visit from Instagram or TikTok on their phones. Support RM / SGD display with editable sample products around RM 19–89.
- Product cards and details must clearly show material, hypoallergenic, water/tarnish resistance, and size/length. Until real catalog data is supplied these are sample specs, not verified product claims.
- Include the requested MY/SG trust bar, explicitly placeholder reviews, gift packaging, planned payment methods, and an SSM registration placeholder. Do not present sample reviews as real or planned payments as integrated.
- The supplied brief leaves WhatsApp number, checkout provider, and multilingual support undecided. Do not invent these details or present preview forms as live services.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
