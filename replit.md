# Lora & Me

A warm, personal website for an affordable everyday jewelry brand based in Malaysia.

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

- The site should feel like opening your best friend's jewelry drawer. Lora is a friendly big sister picking pieces for the customer, “Me.”
- Use warm cream (#FAF6F1), soft blush (#F2D7D0), champagne gold (#C9A66B), and cocoa text (#4A3B34). Avoid black-and-gold luxury styling and cold minimalism.
- Write warm, short, first-person copy from Lora. Tagline: “Little pieces, everyday you.”
- Most customers will visit from Instagram or TikTok on their phones. Prices are in Malaysian Ringgit (RM), with editable sample products around RM 19–89.
- The supplied brief leaves WhatsApp number, checkout provider, and multilingual support undecided. Do not invent these details or present preview forms as live services.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
