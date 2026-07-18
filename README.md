# Atelier Noir

A premium, production-grade e-commerce platform for a handmade calligraphy art studio.
Built as a TypeScript monorepo: a React 19 + Vite storefront/admin client, and a
Node.js + Express + MongoDB API server.

> **Placeholder brand notice**: "Atelier Noir" is a placeholder brand name and all seed
> content (products, copy, imagery references) is illustrative. Swapping in the real
> artist's brand is a config + seed-data change — see `docs/INSTALLATION.md`.

## Monorepo layout

```
/client   React 19 + Vite + TypeScript storefront, user dashboard, admin dashboard
/server   Node.js + Express + TypeScript REST API, MongoDB via Mongoose
/docs     Architecture, database schema, API reference, setup & deployment guides
```

## Documentation

- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — color palette, typography, spacing,
  grid, component and animation guidelines
- [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) — full MongoDB/Mongoose schema
- [`docs/API_ARCHITECTURE.md`](docs/API_ARCHITECTURE.md) — REST API design, auth flow,
  error format
- [`docs/ENV_VARIABLES.md`](docs/ENV_VARIABLES.md) — every environment variable, client
  and server
- [`docs/INSTALLATION.md`](docs/INSTALLATION.md) — local setup and run instructions

## Tech stack

**Frontend**: React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, GSAP,
React Router, React Hook Form, Zod, Zustand, TanStack Query, Axios

**Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT (access + rotating
refresh token), Google OAuth, Cloudinary, Stripe, Nodemailer

**Deployment target**: Vercel (client), Render/Railway (server), MongoDB Atlas

## Status

This project is being built in phases — see the build plan for the full roadmap.
Phase 0 (this commit): monorepo foundation, architecture docs, and a running
client/server skeleton. Business logic (auth, products, cart, checkout, dashboards)
lands in subsequent phases.

## Quick start

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md).
