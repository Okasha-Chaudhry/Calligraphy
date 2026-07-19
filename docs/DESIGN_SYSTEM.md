# Design System — Khadija

This is the single source of truth for visual language. Every Tailwind token, every
shadcn/ui theme override, and every Framer Motion/GSAP timing value used in `/client`
must trace back to a value defined here. Nothing in components should hardcode a raw
hex, px, or ms value that isn't already a token below.

Design intent: an atelier, not a storefront. Quiet, tactile, ink-and-paper luxury —
closer to a fine stationer's or an art gallery than a typical e-commerce template.
Generous whitespace, restrained gold used as punctuation rather than decoration,
serif display type set large, sans-serif UI type set small and precise.

## 1. Color palette

### 1.1 Light theme (default)

| Token | Hex | Usage |
|---|---|---|
| `canvas` | `#FBF9F5` | Page background (ivory) |
| `surface` | `#F7F3EC` | Card/section background (warm cream) |
| `surface-raised` | `#FFFFFF` | Modals, popovers, elevated cards |
| `ink` | `#1C1A16` | Primary text (near-black, warm) |
| `ink-muted` | `#6F6759` | Secondary text, captions, meta |
| `ink-faint` | `#A79E8D` | Placeholder text, disabled state |
| `border` | `#E4DDCF` | Hairline borders, dividers |
| `border-strong` | `#D2C8B4` | Input borders, table borders |
| `gold` | `#B08D3F` | Primary accent — CTAs, links, active state |
| `gold-hover` | `#96762F` | Accent hover/active/pressed |
| `gold-tint` | `#EFE3C4` | Accent backgrounds, badges, subtle highlight |
| `gold-line` | `#D8C48E` | Decorative rules, underlines |
| `success` | `#4C7A5E` | In-stock, confirmation |
| `warning` | `#B4842E` | Low stock, pending |
| `danger` | `#A6432F` | Errors, sold out, destructive actions |

### 1.2 Dark theme

| Token | Hex | Usage |
|---|---|---|
| `canvas` | `#0E0D0B` | Page background |
| `surface` | `#161512` | Card/section background |
| `surface-raised` | `#1E1C18` | Modals, popovers |
| `ink` | `#F3EFE6` | Primary text |
| `ink-muted` | `#A79E8D` | Secondary text |
| `ink-faint` | `#6F6759` | Placeholder, disabled |
| `border` | `#2A2823` | Hairline borders |
| `border-strong` | `#3A362E` | Input/table borders |
| `gold` | `#D4B461` | Primary accent |
| `gold-hover` | `#E5C87E` | Accent hover |
| `gold-tint` | `#332C1C` | Accent backgrounds |
| `gold-line` | `#57492A` | Decorative rules |
| `success` / `warning` / `danger` | `#6FA383` / `#D4A24E` / `#C4614A` | Same roles, lightened for contrast |

**Rules**: gold never covers more than ~5% of a viewport at once — it marks price,
primary CTA, active nav underline, and rating stars, nothing else. Never place gold
text on `gold-tint` background without a 4.5:1 contrast check. Both themes must hit
WCAG AA (4.5:1 body text, 3:1 large text) — verified per component, not assumed.

## 2. Typography

| Family | Role | Weights loaded |
|---|---|---|
| **EB Garamond** | Hero headlines, section titles, product names on PDP — classic/traditional book-serif | 400, 500, 600, 700 (+ italic 400) |
| **Cormorant Garamond** | Editorial accents: pull quotes, artist notes, testimonials, price on hero cards | 400, 500, 600 (+ italic) |
| **Inter** | All UI: nav, buttons, forms, body copy, table content | 400, 500, 600 |
| **Space Grotesk** | Numeric/label content: prices in listings, SKUs, badges, uppercase eyebrow labels, nav caps | 500, 600 |

### Type scale (fluid, `clamp()`-based, 4px-aligned at rest)

Scaled down ~20% from the original tokens per user feedback that headings read too large
at every size.

| Token | Size (desktop) | Size (mobile) | Family | Tracking |
|---|---|---|---|---|
| `display-1` | 72px / 1.05 | 36px / 1.05 | EB Garamond 600 | -0.02em |
| `display-2` | 52px / 1.08 | 30px / 1.08 | EB Garamond 500 | -0.02em |
| `heading-1` | 36px / 1.15 | 24px / 1.15 | EB Garamond 500 | -0.01em |
| `heading-2` | 26px / 1.25 | 20px / 1.25 | EB Garamond 500 | -0.01em |
| `heading-3` | 18px / 1.35 | 18px / 1.35 | EB Garamond 500 | 0 |
| `editorial` | 18px / 1.55 | 18px / 1.55 | Cormorant Garamond 500 italic | 0 |
| `body-lg` | 16px / 1.6 | 16px / 1.6 | Inter 400 | 0 |
| `body` | 14px / 1.6 | 14px / 1.6 | Inter 400 | 0 |
| `body-sm` | 13px / 1.5 | 13px / 1.5 | Inter 400 | 0 |
| `label` | 12px / 1.3 | 12px / 1.3 | Space Grotesk 600 | 0.12em, uppercase |
| `numeric` | 14px / 1.4 | 14px / 1.4 | Space Grotesk 500 | 0 |

Fonts are self-hosted via `@fontsource` (no third-party CDN request), subset to
`latin` initially, loaded with `font-display: swap`.

## 3. Spacing system

4px base unit. Tailwind's default scale is used as-is (`1 = 4px … 96 = 384px`) with
these named semantic aliases added in `tailwind.config`:

| Alias | Value | Usage |
|---|---|---|
| `gutter-mobile` | 20px | Screen edge padding, mobile |
| `gutter-desktop` | 64px | Screen edge padding, desktop |
| `section-y-mobile` | 64px | Vertical rhythm between homepage sections, mobile |
| `section-y-desktop` | 128px | Vertical rhythm between homepage sections, desktop |
| `card-gap` | 32px | Grid gap between product/collection cards |

## 4. Grid & breakpoints

| Breakpoint | Min-width | Columns | Gutter |
|---|---|---|---|
| `xs` (mobile) | 0 | 4 | 20px |
| `sm` | 640px | 4 | 24px |
| `md` (tablet) | 768px | 8 | 32px |
| `lg` (laptop) | 1024px | 12 | 40px |
| `xl` (desktop) | 1280px | 12 | 64px |
| `2xl` | 1536px | 12 | 64px |
| `3xl` (large TV / ultra-wide) | 1920px | 12, max content width 1600px centered | 64px |

Container max-width caps at 1600px at `3xl` and above so type/imagery never stretches
past a comfortable reading/viewing measure on large displays.

## 5. Elevation (shadows)

Soft, warm, low-opacity — never a cold grey drop shadow.

| Token | Value |
|---|---|
| `shadow-xs` | `0 1px 2px 0 rgb(28 26 22 / 0.04)` |
| `shadow-sm` | `0 2px 8px -2px rgb(28 26 22 / 0.06)` |
| `shadow-md` | `0 8px 24px -4px rgb(28 26 22 / 0.08)` |
| `shadow-lg` | `0 24px 48px -12px rgb(28 26 22 / 0.14)` |
| `shadow-gold` | `0 8px 24px -6px rgb(176 141 63 / 0.35)` — used only on primary CTA hover |

Radii: `radius-sm 4px` (badges, inputs), `radius-md 8px` (cards, buttons),
`radius-lg 16px` (modals, image frames), `radius-full` (pills, avatars).

## 6. Component guidelines

- **Buttons**: `primary` (ink bg / canvas text, inverts to gold underline reveal on
  hover), `gold` (gold bg, reserved for the single most important CTA per screen —
  "Add to Cart", "Place Order"), `outline` (1px `border-strong`, transparent bg),
  `ghost` (no border, `ink-muted` text, used in toolbars/filters), `link` (underlined
  Cormorant italic, used inline in editorial copy). All buttons: `label` typography,
  44px min touch target, 200ms color/transform transition.
- **Cards**: product cards use a 4:5 image ratio, no visible border (shadow-xs only),
  reveal a thin `gold-line` rule under the title on hover. Collection cards are full-
  bleed image with a bottom gradient scrim and EB Garamond title overlaid.
- **Inputs**: underline-style by default (bottom `border-strong`, no box), transitions
  to `gold` underline on focus, label animates from placeholder to floating `label`
  style on focus/filled (Framer Motion `layout` animation, not CSS-only).
- **Badges**: pill, `label` typography, `gold-tint` bg + `gold-hover` text for
  "New"/"Limited", `danger`/10% bg for "Sold Out", `success`/10% bg for "In Stock".
- **Navigation**: transparent-over-hero on load, crossfades to `surface` + `shadow-sm`
  on scroll past 80px. Nav links use `label` typography with a gold underline that
  draws in on hover (not a static underline).
- **Sidebar** (admin/user dashboard): `surface` background, active item marked with a
  2px `gold` left border + `gold-tint` background, icons at 18px.
- **Footer**: `ink` background / `canvas` text (inverted), EB Garamond for the
  newsletter headline, generous 96px+ top padding, gold hairline top border.

## 7. Animation guidelines

Two libraries, two jobs — never overlap them on the same property of the same element:
**Framer Motion** owns React-driven UI state (route transitions, component mount/
unmount, hover/tap micro-interactions, layout animation). **GSAP (+ ScrollTrigger)**
owns scroll-linked and timeline-driven sequences (hero parallax, pinned sections,
scroll-scrubbed reveals) where imperative control and performance at scale matter.

| Token | Value | Usage |
|---|---|---|
| `ease-premium` | `cubic-bezier(0.16, 1, 0.3, 1)` | Default for nearly everything — a fast-start, soft-land curve |
| `ease-in-out-soft` | `cubic-bezier(0.65, 0, 0.35, 1)` | Symmetric transitions (tab switches, toggles) |
| `duration-instant` | 120ms | Hover color, focus ring |
| `duration-fast` | 220ms | Button/input state change |
| `duration-base` | 400ms | Modal/drawer open, card hover lift |
| `duration-slow` | 700ms | Page transition, hero reveal step |
| `duration-cinematic` | 1100–1600ms | Loading screen, hero text stagger |

Concrete patterns:
- **Page transition**: fade + 12px translate-Y out/in, `duration-slow`, `ease-premium`,
  crossfade not a hard cut.
- **Reveal-on-scroll**: elements start at `opacity: 0, translateY: 24px`, animate in
  once on intersection (Framer `whileInView`, `viewport={{ once: true, margin: "-10%" }}`).
- **Text reveal**: headline split into words/lines, staggered 40ms per word,
  `duration-base`, used once per hero, not repeated on every heading (restraint).
- **Hero parallax**: GSAP ScrollTrigger, background image moves at 0.4x scroll speed,
  foreground artwork at 1x — subtle, max 80px total travel.
- **Cursor effects**: a custom cursor ring (mix-blend-difference) only on desktop
  pointer-fine devices, disabled entirely on touch/reduced-motion.
- **Glassmorphism**: reserved for the sticky mini-cart and the nav-on-scroll state —
  `backdrop-blur(16px)` + `surface` at 80% opacity + 1px `border`. Not used decoratively.
- **Micro-interactions**: buttons scale to 0.98 on tap, cards lift `shadow-sm → shadow-md`
  with a 4px translate-Y on hover, wishlist heart has a spring "pop" on toggle.
- **Loading screen**: an ink-stroke SVG path draws the wordmark (`stroke-dashoffset`
  animation via Framer Motion `pathLength`), then the whole screen wipes up on
  completion. Max 1.6s, skippable after first paint if assets are cached.
- **Reduced motion**: every animation above must have a `prefers-reduced-motion`
  fallback that swaps to an opacity-only, ≤150ms transition. This is enforced via a
  single `useReducedMotion`-aware wrapper, not per-component checks.

## 8. Iconography & imagery

Icons: `lucide-react` at 18/20/24px, 1.5px stroke, `ink-muted` default / `ink` on
hover/active. Product photography: consistent warm, neutral-lit studio background
across the catalog (art-directed at seed/content time, not a code concern) — always
served through Cloudinary's `f_auto,q_auto` transformation, never raw uploads.
