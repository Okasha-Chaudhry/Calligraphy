# Installation & Local Setup

## Prerequisites

- Node.js 20+ and npm 10+
- Git
- (From Phase 1 onward) a MongoDB Atlas cluster, Cloudinary account, Google Cloud
  OAuth client, SMTP credentials
- (From Phase 4 onward) a Stripe account

## Current status (Phase 0)

Only the foundation is in place: monorepo tooling, the architecture docs, and a
running client/server skeleton with no business logic yet. `npm run dev:server`
boots Express with a working `/api/v1/health` route; `npm run dev:client` boots the
Vite dev server with a placeholder page that visually confirms the design tokens
(fonts, colors, spacing) are wired correctly. Auth, products, cart, checkout, and the
dashboards land in later phases — see the project README for the roadmap.

## Setup

```bash
# 1. Install all workspace dependencies from the repo root
npm install

# 2. Copy env templates and fill in what's available for the current phase
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Run both dev servers (two terminals, or use the two commands below)
npm run dev:server   # http://localhost:5000
npm run dev:client   # http://localhost:5173
```

See [`docs/ENV_VARIABLES.md`](ENV_VARIABLES.md) for what each variable does and which
phase first requires it — you do not need real Stripe/Cloudinary/Google/SMTP
credentials to run Phase 0.

## Verifying the setup

- `curl http://localhost:5000/api/v1/health` → `{"success":true,"data":{"status":"ok",...}}`
- Open `http://localhost:5173` → placeholder homepage renders with Playfair Display /
  Cormorant Garamond / Inter / Space Grotesk fonts and the cream/gold/ink palette.

## Building for production

```bash
npm run build   # builds server (tsc) then client (tsc -b && vite build)
```

Server output: `server/dist/`. Client output: `client/dist/`.

## Seeding the database

Once Phase 1 models and the seed script exist:
```bash
npm run seed
```
Populates MongoDB with the placeholder "Atelier Noir" catalog (categories, collections,
products, an admin user) — see `server/src/scripts/seed.ts` when it lands.

## Deployment

Covered in full once Phase 8 ships the deployment configs. Summary of the target
topology: client → Vercel, server → Render or Railway, database → MongoDB Atlas,
images → Cloudinary, payments → Stripe, email → your SMTP provider of choice.
