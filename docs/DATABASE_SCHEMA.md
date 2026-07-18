# Database Schema — Atelier Noir

MongoDB via Mongoose. This document is the contract for the models built in Phase 1
(`server/src/models/*.ts`). Field shapes are given as TypeScript interfaces; the actual
`Schema` definitions mirror these exactly plus Mongoose-specific options (validators,
indexes, hooks) noted inline.

**Conventions used throughout**:
- All monetary values are stored as **integers in the smallest currency unit** (cents)
  to avoid floating-point drift — a `$42.00` product has `price: 4200`. Formatting to
  display currency happens only at the presentation layer.
- Every top-level collection has Mongoose-managed `createdAt` / `updatedAt`
  (`timestamps: true`) — omitted from the field tables below for brevity.
- `ref` fields store an `ObjectId`; population happens per-query, never eagerly.
- Snapshot fields (e.g. an order's shipping address, a review's product name) are
  **copied at write time**, not populated at read time — history must not change if
  the source document is later edited.

## Entity relationship overview

```
User ──< Address (embedded array)
User ──1:1── Wishlist ──< Product (ref)
User ──< Review >── Product
User ──< Order ──< OrderItem (embedded, snapshots Product)
User ──< CustomOrder ──> Order (linkedOrder, once converted)
User ──< Notification

Category ──< Product   (many-to-one)
Category ──< Category  (self-ref, subcategories)
Collection >──< Product (many-to-many via Product.collections[])
Tag >──< Product        (many-to-many via Product.tags[])

Coupon ──< Order (applied, snapshotted)
GiftCard ──< Order (redemptions, embedded)

Settings — singleton, no relations
```

## User

```ts
interface User {
  _id: ObjectId;
  firstName: string;
  lastName: string;
  email: string;                 // unique, lowercase, indexed
  password?: string;              // bcrypt hash, select:false; absent for OAuth-only accounts
  googleId?: string;               // sparse unique index
  avatar?: { url: string; publicId: string };
  role: "customer" | "admin" | "superadmin";   // default "customer"
  phone?: string;
  addresses: Address[];            // embedded subdocuments, see below
  isEmailVerified: boolean;
  emailVerification?: { tokenHash: string; expiresAt: Date };
  passwordReset?: { tokenHash: string; expiresAt: Date };
  refreshTokens: {
    tokenHash: string;             // never store raw refresh tokens
    userAgent: string;
    ip: string;
    createdAt: Date;
    expiresAt: Date;
  }[];
  preferences: {
    newsletterOptIn: boolean;
    theme: "light" | "dark" | "system";
    currency: string;              // ISO 4217, default "USD"
  };
  isActive: boolean;                // false = soft-banned
  lastLoginAt?: Date;
}
```
Indexes: `email` unique; `googleId` sparse unique; `role`.
Password is `select:false` by default and hashed via a pre-save hook (bcrypt, cost 12).
Multiple `refreshTokens` entries support concurrent sessions across devices; each
rotates (old hash removed, new one issued) on every `/auth/refresh` call.

### Address (embedded subdocument — `User.addresses[]`, and snapshotted into `Order`)

```ts
interface Address {
  _id: ObjectId;
  label?: string;          // "Home", "Studio"
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;          // ISO 3166-1 alpha-2
  isDefault: boolean;
}
```

## Product

```ts
interface Product {
  _id: ObjectId;
  name: string;
  slug: string;                    // unique, indexed
  sku: string;                     // unique
  shortDescription: string;
  description: string;             // markdown
  images: { url: string; publicId: string; alt: string; width: number; height: number }[];
  category: ObjectId;              // ref Category
  collections: ObjectId[];         // ref Collection
  tags: ObjectId[];                // ref Tag
  productType: "original" | "made_to_order" | "print";
  price: number;                   // cents, base price
  compareAtPrice?: number;         // cents, for strike-through discount display
  currency: string;                // default "USD"
  trackInventory: boolean;
  stock: number;                   // meaningful when trackInventory=true and no variants
  optionGroups: {
    name: string;                  // "Size" | "Frame" | "Material" | ...
    values: { label: string; priceModifier: number; }[];  // cents delta from base price
  }[];
  variants: {
    sku: string;
    optionValues: Record<string, string>;  // { Size: "A4", Frame: "Oak" }
    price: number;                 // resolved absolute price for this combo
    stock: number;
    images?: string[];             // publicIds, subset of product.images
  }[];
  isCustomizable: boolean;         // surfaces "Request Custom Version" on PDP
  dimensions?: { width: number; height: number; depth?: number; unit: "cm" | "in" };
  weight?: { value: number; unit: "g" | "kg" | "lb" };
  artistNotes?: string;            // editorial copy, Cormorant styling on PDP
  ratingsAverage: number;          // denormalized, default 0
  ratingsCount: number;            // denormalized, default 0
  viewCount: number;
  isFeatured: boolean;
  isActive: boolean;                // draft vs published
  seo: { metaTitle?: string; metaDescription?: string; ogImage?: string };
  createdBy: ObjectId;              // ref User (admin)
}
```
Indexes: `slug` unique; text index on `name` + `shortDescription` + `description` for
search; compound `{ category: 1, isActive: 1 }`; `{ isFeatured: 1, isActive: 1 }`;
`{ collections: 1 }`.
`isSoldOut` is **not stored** — computed as `trackInventory && stock <= 0` (or all
variants out of stock) at the API/service layer, so it's never stale.

## Category

```ts
interface Category {
  _id: ObjectId;
  name: string;
  slug: string;             // unique
  description?: string;
  image?: { url: string; publicId: string };
  parent?: ObjectId;         // ref Category, self-referencing for subcategories
  order: number;             // manual sort weight
  isActive: boolean;
  seo: { metaTitle?: string; metaDescription?: string };
}
```
Indexes: `slug` unique; `parent`.

## Collection (curated groupings, e.g. "Wedding Suite", "Ink Wash Series")

```ts
interface Collection {
  _id: ObjectId;
  name: string;
  slug: string;              // unique
  description?: string;
  coverImage: { url: string; publicId: string };
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  seo: { metaTitle?: string; metaDescription?: string };
}
```
Indexes: `slug` unique. Membership is queried via `Product.collections` — no embedded
product list, to avoid array bloat and stale references.

## Tag

```ts
interface Tag { _id: ObjectId; name: string; slug: string; }
```
Indexes: `slug` unique.

## Review

```ts
interface Review {
  _id: ObjectId;
  product: ObjectId;         // ref Product
  user: ObjectId;            // ref User
  order: ObjectId;           // ref Order — proves verified purchase
  rating: number;            // 1–5, integer
  title?: string;
  comment: string;
  images: { url: string; publicId: string }[];
  isApproved: boolean;       // admin moderation gate before public display
  helpfulVotes: number;
  adminReply?: { text: string; repliedAt: Date };
}
```
Indexes: compound unique `{ product: 1, order: 1 }` (one review per line item purchased);
`{ product: 1, isApproved: 1 }` for listing.
`Product.ratingsAverage` / `ratingsCount` recompute via a post-save/post-remove hook on
`Review`, scoped to `isApproved: true` reviews only.

## Order

```ts
interface Order {
  _id: ObjectId;
  orderNumber: string;        // unique, human-readable e.g. "AN-20260718-0F3K"
  user?: ObjectId;             // ref User — null for guest checkout
  guestEmail?: string;         // required if user is null
  items: {
    product: ObjectId;          // ref Product
    name: string;                // snapshot
    image: string;               // snapshot, single thumbnail URL
    sku: string;                 // snapshot
    selectedOptions: Record<string, string>;
    unitPrice: number;           // cents, snapshot
    quantity: number;
    subtotal: number;            // cents
  }[];
  shippingAddress: Address;      // embedded snapshot, not a ref
  billingAddress: Address;       // embedded snapshot
  pricing: {
    subtotal: number;
    discount: number;
    shippingFee: number;
    tax: number;
    total: number;
    currency: string;
  };
  coupon?: { code: string; discountType: "percentage" | "fixed"; discountValue: number };
  payment: {
    provider: "stripe";
    paymentIntentId?: string;
    status: "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
    method?: string;
    paidAt?: Date;
  };
  fulfillment: {
    status: "pending" | "processing" | "shipped" | "out_for_delivery" | "delivered" | "cancelled" | "returned";
    carrier?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    shippedAt?: Date;
    deliveredAt?: Date;
  };
  customOrderRef?: ObjectId;     // ref CustomOrder, if this order originated as one
  customerNote?: string;
  statusHistory: { status: string; note?: string; changedAt: Date; changedBy?: ObjectId }[];
  invoiceUrl?: string;            // Cloudinary-hosted generated PDF
}
```
Indexes: `orderNumber` unique; `user`; `payment.status`; `fulfillment.status`;
`createdAt` descending (order history, admin listing). `orderNumber` is generated
server-side at creation — never client-supplied.

## Coupon

```ts
interface Coupon {
  _id: ObjectId;
  code: string;                 // unique, stored uppercase
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;         // percentage points or cents depending on type
  minOrderValue?: number;        // cents
  maxDiscountAmount?: number;    // cents, cap for percentage-type coupons
  appliesTo: { categories: ObjectId[]; products: ObjectId[]; collections: ObjectId[] }; // empty arrays = store-wide
  usageLimit?: number;            // total redemptions allowed, undefined = unlimited
  usageLimitPerUser?: number;
  usedCount: number;
  startsAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
}
```
Indexes: `code` unique.

## GiftCard

```ts
interface GiftCard {
  _id: ObjectId;
  code: string;                  // unique, generated
  initialBalance: number;         // cents
  currentBalance: number;         // cents
  currency: string;
  purchasedBy?: ObjectId;         // ref User
  recipientEmail: string;
  recipientName?: string;
  senderMessage?: string;
  isActive: boolean;
  expiresAt?: Date;
  redemptions: { order: ObjectId; amount: number; redeemedAt: Date }[];
}
```
Indexes: `code` unique.

## Wishlist

```ts
interface Wishlist {
  _id: ObjectId;
  user: ObjectId;                 // ref User, unique — one wishlist per user
  items: { product: ObjectId; addedAt: Date; notifyOnRestock: boolean }[];
}
```
Indexes: `user` unique.

## Blog

```ts
interface Blog {
  _id: ObjectId;
  title: string;
  slug: string;                   // unique
  excerpt: string;
  content: string;                 // markdown
  coverImage: { url: string; publicId: string };
  author: ObjectId;                // ref User
  tags: string[];
  status: "draft" | "published" | "scheduled";
  publishedAt?: Date;
  readTimeMinutes: number;
  viewCount: number;
  seo: { metaTitle?: string; metaDescription?: string; ogImage?: string };
}
```
Indexes: `slug` unique; compound `{ status: 1, publishedAt: -1 }`.

## CustomOrder

```ts
interface CustomOrder {
  _id: ObjectId;
  user?: ObjectId;                 // ref User, null for guest requests
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  referenceImages: { url: string; publicId: string }[];
  instructions: string;
  colorPreferences: string[];
  size?: { width: number; height: number; unit: "cm" | "in" };
  material?: string;
  deadline?: Date;
  budgetRange?: { min: number; max: number };   // cents
  priceEstimate?: number;                         // cents, admin-set
  status: "submitted" | "reviewing" | "quoted" | "accepted" | "rejected" | "in_progress" | "completed" | "converted_to_order";
  adminNotes?: string;
  linkedOrder?: ObjectId;                          // ref Order, once converted
  quoteHistory: { price: number; note?: string; quotedAt: Date; quotedBy: ObjectId }[];
}
```
Indexes: `user`; `status`.

## Notification

```ts
interface Notification {
  _id: ObjectId;
  user: ObjectId;                  // ref User
  type: "order_update" | "custom_order_update" | "price_drop" | "back_in_stock" | "review_reply" | "promotion" | "system";
  title: string;
  message: string;
  link?: string;                    // relative client path
  isRead: boolean;
  meta?: Record<string, unknown>;
}
```
Indexes: compound `{ user: 1, isRead: 1 }`; `createdAt` descending.

## Settings (singleton)

```ts
interface Settings {
  _id: ObjectId;                   // fixed known ObjectId, enforced singleton at service layer
  siteName: string;
  siteTagline: string;
  logo: { url: string; publicId: string };
  favicon: { url: string; publicId: string };
  heroSlides: {
    title: string; subtitle?: string;
    image: { url: string; publicId: string };
    ctaText?: string; ctaLink?: string;
    order: number; isActive: boolean;
  }[];
  homepageSections: {
    type: "hero" | "featuredCollections" | "latestArtwork" | "aboutTeaser" | "testimonials" | "instagramFeed" | "newsletter";
    isVisible: boolean;
    order: number;
    config?: Record<string, unknown>;
  }[];
  contact: { email: string; phone?: string; whatsapp?: string; address?: string; mapEmbedUrl?: string };
  social: { instagram?: string; pinterest?: string; facebook?: string; twitter?: string };
  seoDefaults: { metaTitle: string; metaDescription: string; ogImage?: string };
  shippingRules: { region: string; flatFee: number; freeShippingThreshold?: number }[];
  taxRate: number;                  // percentage, single-rate model for v1
  currency: string;
  maintenanceMode: boolean;
}
```
Enforced as a singleton via `findOneAndUpdate({}, update, { upsert: true })` in the
settings service — the API never exposes a create/delete for this collection.

## Indexing strategy summary

- **Uniqueness**: `User.email`, `User.googleId` (sparse), `Product.slug`,
  `Product.sku`, `Category.slug`, `Collection.slug`, `Tag.slug`, `Blog.slug`,
  `Order.orderNumber`, `Coupon.code`, `GiftCard.code`, `Wishlist.user`.
- **Search**: MongoDB text index on `Product` (`name`, `shortDescription`,
  `description`) for the storefront search bar in Phase 3; can be swapped for Atlas
  Search later without a schema change.
- **Listing/filter performance**: compound indexes on the fields every product-listing
  query filters or sorts by (`category+isActive`, `isFeatured+isActive`, `collections`).
- **Dashboard queries**: `createdAt: -1` on `Order` for admin recency sort;
  `{ user, isRead }` on `Notification` for the unread-count badge.
