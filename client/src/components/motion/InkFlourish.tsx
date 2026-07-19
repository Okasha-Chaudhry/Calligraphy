import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM } from "@/lib/motion";

interface InkFlourishProps {
  className?: string;
  delay?: number;
}

/**
 * A small abstract decorative swash that literally draws itself in via stroke-dashoffset
 * (Framer's `pathLength`) — an accent only, deliberately not a rendering of any script or
 * religious content. Mount-triggered (not scroll-linked), so this is Framer's job per
 * docs/DESIGN_SYSTEM.md §7, not GSAP's.
 */
export function InkFlourish({ className, delay = 0 }: InkFlourishProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 300 40" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <motion.path
        d="M5 26 C 40 4, 78 42, 118 20 C 158 -2, 198 38, 238 16 C 258 6, 280 10, 295 18"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: prefersReducedMotion ? 1 : 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                pathLength: { duration: DURATION.cinematic, ease: EASE_PREMIUM, delay },
                opacity: { duration: DURATION.fast, delay },
              }
        }
      />
    </svg>
  );
}
