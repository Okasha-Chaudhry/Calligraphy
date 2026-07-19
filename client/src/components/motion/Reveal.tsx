import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM, REDUCED_TRANSITION } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section";
}

/** Shared reveal-on-scroll wrapper per docs/DESIGN_SYSTEM.md §7 — reuse this instead of hand-rolled whileInView variants. */
export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : { duration: DURATION.base, ease: EASE_PREMIUM, delay }}
    >
      {children}
    </Component>
  );
}
