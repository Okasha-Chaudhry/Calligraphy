export const EASE_PREMIUM = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_SOFT = [0.65, 0, 0.35, 1] as const;

export const DURATION = {
  instant: 0.12,
  fast: 0.22,
  base: 0.4,
  slow: 0.7,
  cinematic: 1.3,
} as const;

/** Opacity-only, ≤150ms fallback per docs/DESIGN_SYSTEM.md §7 reduced-motion rule. */
export const REDUCED_TRANSITION = { duration: 0.15, ease: "linear" } as const;
