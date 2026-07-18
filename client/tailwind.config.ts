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
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        "surface-raised": "var(--color-surface-raised)",
        ink: "var(--color-ink)",
        "ink-muted": "var(--color-ink-muted)",
        "ink-faint": "var(--color-ink-faint)",
        border: {
          DEFAULT: "var(--color-border)",
          strong: "var(--color-border-strong)",
        },
        gold: {
          DEFAULT: "var(--color-gold)",
          hover: "var(--color-gold-hover)",
          tint: "var(--color-gold-tint)",
          line: "var(--color-gold-line)",
        },
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)",
      },
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        editorial: ["'Cormorant Garamond'", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'Space Grotesk'", "monospace"],
      },
      fontSize: {
        "display-1": ["clamp(2.75rem, 5vw + 1rem, 5.5rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        "display-2": ["clamp(2.25rem, 4vw + 1rem, 4rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "heading-1": ["clamp(1.875rem, 2.5vw + 1rem, 2.75rem)", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
        "heading-2": ["clamp(1.5rem, 1.5vw + 1rem, 2rem)", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "heading-3": ["1.25rem", { lineHeight: "1.3" }],
        editorial: ["1.375rem", { lineHeight: "1.5" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        body: ["0.9375rem", { lineHeight: "1.6" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.12em" }],
        numeric: ["0.9375rem", { lineHeight: "1.4" }],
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
      },
      maxWidth: {
        content: "1600px",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
