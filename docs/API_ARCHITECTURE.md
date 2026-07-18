# API Architecture — Atelier Noir

Base URL: `/api/v1`. All request/response bodies are JSON (`multipart/form-data` only
for image upload endpoints). This document is the contract the `server/src/modules/*`
routers implement in Phase 1+ and the client's `lib/api` layer consumes.

## 1. Versioning & envelope

Every route is mounted under `/api/v1`. A breaking change ships as `/api/v2` alongside
the old version rather than mutating it in place.

**Success envelope**:
```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 20, "total": 134 } }
```
`meta` is present only on paginated list endpoints.

**Error envelope** (thrown via the shared `AppError` class, caught by the single global
error middleware — no route handles its own error formatting):
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": [{ "field": "email", "message": "Must be a valid email address" }]
  }
}
```
Standard `code` values: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN`
(403), `NOT_FOUND` (404), `CONFLICT` (409), `RATE_LIMITED` (429), `INTERNAL_ERROR`
(500). HTTP status always matches the semantic error, never `200` with an error body.

## 2. Auth flow

- **Registration**: `POST /auth/register` → creates user, sends verification email
  (Nodemailer), returns access token + sets refresh cookie immediately (email
  verification is a soft gate — a banner prompts verification, it does not block
  browsing/purchasing for v1).
- **Login**: `POST /auth/login` → validates credentials, issues:
  - **Access token**: JWT, 15 min TTL, returned in the JSON body, held in memory
    (Zustand auth store) on the client — never `localStorage`.
  - **Refresh token**: opaque random token, 30 day TTL, set as an `httpOnly`,
    `secure`, `sameSite=strict` cookie. Only its **hash** is persisted
    (`User.refreshTokens[]`); the raw value never touches the database.
- **Refresh**: `POST /auth/refresh` reads the cookie, validates + **rotates** it
  (old hash deleted, new one issued) — refresh token reuse (an old, already-rotated
  token presented again) revokes the entire session family and forces re-login, which
  is the standard defense against stolen-refresh-token replay.
- **Logout**: `POST /auth/logout` clears the cookie and deletes that session's stored
  hash. `POST /auth/logout-all` clears every stored hash for the user (all devices).
- **Google login**: client obtains an ID token via Google Identity Services, sends it
  to `POST /auth/google`; server verifies it with `google-auth-library`
  (`OAuth2Client.verifyIdToken`), upserts the user by `googleId`/email, then issues the
  same access+refresh pair as a normal login. No Passport dependency.
- **Password reset**: `POST /auth/forgot-password` emails a single-use, hashed,
  15-minute token link; `POST /auth/reset-password` consumes it and invalidates all
  existing refresh tokens for that user (a compromised-password event should also kill
  existing sessions).
- **Authorization middleware**: `requireAuth` verifies the access token (with the
  refresh-cookie fallback handled client-side, not server-side — the server never
  silently upgrades a request); `requireRole("admin")` gates admin routes on top of
  `requireAuth`.

## 3. Standard list-query parameters

Every collection-listing endpoint (`products`, `blog`, admin `orders`, etc.) accepts:

| Param | Example | Notes |
|---|---|---|
| `page`, `limit` | `page=2&limit=24` | 1-indexed; `limit` capped server-side at 100 |
| `sort` | `sort=-createdAt`, `sort=price` | prefix `-` = descending; whitelist per-route |
| `q` | `q=wax seal` | full-text search where applicable |
| filters | `category=ink-wash&minPrice=2000&maxPrice=9000&inStock=true` | route-specific whitelist, never passed through to Mongo unvalidated |

## 4. Rate limiting policy

`express-rate-limit`, keyed by IP (+ user id when authenticated), tiered:

| Scope | Window | Max |
|---|---|---|
| Global default | 15 min | 300 req |
| `/auth/login`, `/auth/register` | 15 min | 10 req |
| `/auth/forgot-password` | 1 hour | 5 req |
| `/reviews`, `/custom-orders` (write) | 1 hour | 20 req |
| `/uploads/*` | 1 hour | 30 req |

Exceeding a limit returns `429` with `RATE_LIMITED` and a `Retry-After` header.

## 5. Endpoint map

### Auth — `/auth`
`POST /register` · `POST /login` · `POST /google` · `POST /refresh` · `POST /logout`
`POST /logout-all` · `POST /verify-email` · `POST /resend-verification`
`POST /forgot-password` · `POST /reset-password` · `GET /me`

### Users — `/users` (self-service, `requireAuth`)
`GET /me` · `PATCH /me` · `PATCH /me/password` · `DELETE /me`
`GET /me/addresses` · `POST /me/addresses` · `PATCH /me/addresses/:id` · `DELETE /me/addresses/:id`
`GET /me/notifications` · `PATCH /me/notifications/:id/read` · `PATCH /me/notifications/read-all`

### Products — `/products` (public reads, admin writes)
`GET /` (list, filter/sort/paginate) · `GET /:slug` · `GET /:slug/related`
`GET /featured` · `GET /search?q=` · `GET /:id/reviews`
`POST /` `PATCH /:id` `DELETE /:id` — admin only

### Categories — `/categories`
`GET /` · `GET /:slug` — public. `POST /` `PATCH /:id` `DELETE /:id` — admin only

### Collections — `/collections`
`GET /` · `GET /:slug` · `GET /:slug/products` — public.
`POST /` `PATCH /:id` `DELETE /:id` — admin only

### Tags — `/tags`
`GET /` — public. `POST /` `DELETE /:id` — admin only

### Cart — `/cart` (stateless client cart in Zustand + `localStorage`; server only
validates on checkout, no persisted server-side cart in v1 — a `POST /cart/validate`
endpoint re-prices and re-checks stock for a client-held cart before checkout)
`POST /validate`

### Wishlist — `/wishlist` (`requireAuth`)
`GET /` · `POST /items` · `DELETE /items/:productId`

### Orders — `/orders`
`POST /` (create from validated cart + payment intent) · `GET /` (own orders,
`requireAuth`) · `GET /:orderNumber` (own, or guest via `?email=` match) ·
`GET /track/:orderNumber` (public, requires matching email — no auth needed for
"Track Order" page) · `GET /:id/invoice`
Admin: `GET /admin/orders` · `PATCH /admin/orders/:id/fulfillment` · `PATCH /admin/orders/:id/payment`

### Payments — `/payments`
`POST /create-intent` (creates a Stripe PaymentIntent for the priced cart) ·
`POST /webhook` (Stripe webhook receiver — raw body, signature-verified, updates
`Order.payment.status` and triggers confirmation email; this is the source of truth
for payment success, never the client's post-payment callback alone)

### Reviews — `/reviews` (`requireAuth` to write)
`POST /` (must reference a delivered order) · `PATCH /:id` (own, within edit window) ·
`DELETE /:id` (own or admin) · `POST /:id/helpful`
Admin: `PATCH /admin/reviews/:id/approve` · `POST /admin/reviews/:id/reply`

### Coupons — `/coupons`
`POST /validate` (checks a code against the current cart, public) — admin CRUD under
`/admin/coupons`

### Gift Cards — `/gift-cards`
`POST /` (purchase) · `POST /redeem` — admin CRUD/lookup under `/admin/gift-cards`

### Blog — `/blog`
`GET /` · `GET /:slug` — public, published only.
Admin: `POST /admin/blog` `PATCH /admin/blog/:id` `DELETE /admin/blog/:id`

### Custom Orders — `/custom-orders`
`POST /` (public/guest-allowed submission with reference image upload) ·
`GET /me` (`requireAuth`) · `GET /:id`
Admin: `GET /admin/custom-orders` · `PATCH /admin/custom-orders/:id/status` ·
`POST /admin/custom-orders/:id/quote` · `POST /admin/custom-orders/:id/convert`

### Uploads — `/uploads` (`requireAuth`, admin for product/hero assets)
`POST /image` (single, Cloudinary, returns `{ url, publicId, width, height }`) ·
`DELETE /image/:publicId`

### Admin — `/admin`
`GET /analytics/overview` (revenue, order count, AOV, top products — date-ranged) ·
`GET /analytics/revenue` (time series for charts) · `GET /customers` ·
`PATCH /customers/:id` (ban/unban, role change — superadmin only for role change)

### Settings — `/settings`
`GET /` — public (site chrome needs it: hero, nav, footer, contact). `PATCH /` — admin.

### Contact — `/contact`
`POST /` — public contact form submission, emails the studio via Nodemailer,
rate-limited.

## 6. Security middleware stack (applied globally in `server/src/app.ts`)

`helmet()` → `cors({ origin: allowlist, credentials: true })` → `express.json({ limit:
'1mb' })` → `cookie-parser` → `express-mongo-sanitize()` → `hpp()` → `compression()` →
per-route `express-rate-limit` → request logger (`pino-http`) → routers → 404 handler →
global error handler. Stripe's `/payments/webhook` is mounted **before**
`express.json()` with `express.raw({ type: 'application/json' })`, since signature
verification requires the raw body.

## 7. Response typing

Every module exports its Zod request-validation schemas from `*.validation.ts` next to
the controller; the same schema shapes are mirrored (not literally shared across the
workspace boundary in v1 — a `packages/shared` workspace is a natural Phase 2+
refactor if duplication becomes painful) on the client for `react-hook-form` resolvers,
so a form's validation rules and the API's validation rules never drift by hand-editing
one and forgetting the other.
