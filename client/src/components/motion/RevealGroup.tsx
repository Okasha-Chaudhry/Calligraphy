import { Children, isValidElement, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM, REDUCED_TRANSITION } from "@/lib/motion";

/** Total stagger spread across all children, regardless of count — avoids a slow linear crawl on large grids. */
const MAX_TOTAL_STAGGER = 0.35;

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
}

/** Staggered reveal-on-scroll for grids (product cards, related products) — wraps each child, doesn't restyle it. */
export function RevealGroup({ children, className }: RevealGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const items = Children.toArray(children);
  const staggerChildren = prefersReducedMotion || items.length <= 1 ? 0 : MAX_TOTAL_STAGGER / items.length;

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren } },
  };

  const item = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion ? REDUCED_TRANSITION : { duration: DURATION.base, ease: EASE_PREMIUM },
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10%" }}
      variants={container}
    >
      {items.map((child, i) => (
        <motion.div key={isValidElement(child) && child.key !== null ? child.key : i} variants={item}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
