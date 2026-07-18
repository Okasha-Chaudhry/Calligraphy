# Environment Variables

Two `.env.example` files are the source of truth: [`server/.env.example`](../server/.env.example)
and [`client/.env.example`](../client/.env.example). Copy each to `.env` in that
workspace and fill in real values as each phase needs them — nothing here is required
all at once.

## Server (`server/.env`)

| Variable | Required from | Description |
|---|---|---|
| `NODE_ENV` | Phase 0 | `development` \| `production` \| `test` |
| `PORT` | Phase 0 | Port the Express server listens on (default `5000`) |
| `CLIENT_URL` | Phase 0 | Exact origin allowed by CORS, e.g. `http://localhost:5173` in dev, the Vercel URL in prod |
| `MONGODB_URI` | Phase 1 | MongoDB Atlas connection string (create a free cluster at mongodb.com/atlas) |
| `JWT_ACCESS_SECRET` | Phase 1 | Random 64+ char string, used to sign 15-min access tokens |
| `JWT_REFRESH_SECRET` | Phase 1 | Random 64+ char string, **different** from the access secret |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Phase 1 | From a Google Cloud OAuth 2.0 Client ID (Web application type) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Phase 1 | From the Cloudinary dashboard |
| `STRIPE_SECRET_KEY` | Phase 4 | Stripe dashboard → Developers → API keys (use a `sk_test_...` key until launch) |
| `STRIPE_WEBHOOK_SECRET` | Phase 4 | From `stripe listen` locally, or the Stripe dashboard webhook endpoint in production |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Phase 1 | Any SMTP provider (e.g. a transactional email provider's SMTP credentials) |
| `EMAIL_FROM` | Phase 1 | Display name + address used as the "from" on transactional emails |

## Client (`client/.env`)

| Variable | Required from | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Phase 0 | Base URL the Axios instance targets, e.g. `http://localhost:5000/api/v1` |
| `VITE_GOOGLE_CLIENT_ID` | Phase 2 | Same Google OAuth Client ID as the server, used client-side by Google Identity Services |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Phase 4 | Stripe's publishable key (`pk_test_...`), safe to expose client-side |

**Never commit `.env` files.** Only `.env.example` is tracked — `.gitignore` at the
repo root enforces this for both workspaces.
