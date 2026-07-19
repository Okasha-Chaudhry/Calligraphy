import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * Every value here maps directly to docs/DESIGN_SYSTEM.md — do not add ad-hoc colors,
 * sizes, or durations outside this file. Colors reference CSS variables (see
 * src/styles/globals.css) so light/dark theming is a variable swap, not a class swap.
 */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "20px", md: "32px", lg: "40px", xl: "64px" },
      screens: { "2xl": "1536px", "3xl": "1920px" },
    },
    screens: {
      xs: "0px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
      "3xl": "1920px",
    },
    extend: {
      colors: {
        // rgb(var(--x) / <alpha-value>) — not bare var(--x) — is what lets Tailwind generate
        // opacity-modified utilities (bg-ink/80, text-canvas/70, etc.) for these theme colors.
        // The CSS variables themselves must hold "R G B" channels, not a hex string — see
        // src/styles/globals.css.
        canvas: "rgb(var(--color-canvas) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-raised": "rgb(var(--color-surface-raised) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        "ink-muted": "rgb(var(--color-ink-muted) / <alpha-value>)",
        "ink-faint": "rgb(var(--color-ink-faint) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--color-border) / <alpha-value>)",
          strong: "rgb(var(--color-border-strong) / <alpha-value>)",
        },
        gold: {
          DEFAULT: "rgb(var(--color-gold) / <alpha-value>)",
          hover: "rgb(var(--color-gold-hover) / <alpha-value>)",
          tint: "rgb(var(--color-gold-tint) / <alpha-value>)",
          line: "rgb(var(--color-gold-line) / <alpha-value>)",
        },
        success: "rgb(var(--color-success) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
      },
      fontFamily: {
        // EB Garamond — classic, traditional book-serif, replacing Playfair Display's
        // more modern-editorial feel per user request for a "classic, traditional" tone.
        display: ["'EB Garamond'", "serif"],
        editorial: ["'Cormorant Garamond'", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'Space Grotesk'", "monospace"],
      },
      fontSize: {
        // Scaled down ~20% across the board from the original tokens — headings read as
        // too large at every size per user feedback.
        "display-1": ["clamp(2.25rem, 4vw + 1rem, 4.5rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-2": ["clamp(1.875rem, 3vw + 1rem, 3.25rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        "heading-1": ["clamp(1.5rem, 2vw + 1rem, 2.25rem)", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "heading-2": ["clamp(1.25rem, 1.2vw + 1rem, 1.625rem)", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        "heading-3": ["1.125rem", { lineHeight: "1.35" }],
        editorial: ["1.125rem", { lineHeight: "1.55" }],
        "body-lg": ["1rem", { lineHeight: "1.6" }],
        body: ["0.875rem", { lineHeight: "1.6" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.12em" }],
        numeric: ["0.875rem", { lineHeight: "1.4" }],
      },
      spacing: {
        "gutter-mobile": "20px",
        "gutter-desktop": "64px",
        "section-y-mobile": "64px",
        "section-y-desktop": "128px",
        "card-gap": "32px",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        lg: "16px",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(28 26 22 / 0.04)",
        sm: "0 2px 8px -2px rgb(28 26 22 / 0.06)",
        md: "0 8px 24px -4px rgb(28 26 22 / 0.08)",
        lg: "0 24px 48px -12px rgb(28 26 22 / 0.14)",
        gold: "0 8px 24px -6px rgb(176 141 63 / 0.35)",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
        "in-out-soft": "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      transitionDuration: {
        instant: "120ms",
        fast: "220ms",
        base: "400ms",
        slow: "700ms",
        cinematic: "1300ms",
      },
      maxWidth: {
        content: "1600px",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
