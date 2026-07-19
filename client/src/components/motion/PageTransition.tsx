import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM, REDUCED_TRANSITION } from "@/lib/motion";

export function PageTransition({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -12 }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : { duration: DURATION.slow, ease: EASE_PREMIUM }}
    >
      {children}
    </motion.div>
  );
}
