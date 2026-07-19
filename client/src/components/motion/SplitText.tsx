import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM, REDUCED_TRANSITION } from "@/lib/motion";

interface SplitTextProps {
  text: string;
  className?: string;
  as?: "h1" | "span";
}

/**
 * Word-by-word stagger reveal. Hero-only per docs/DESIGN_SYSTEM.md §7 restraint rule —
 * do not reuse on every heading, only once per hero.
 */
export function SplitText({ text, className, as = "h1" }: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(" ");
  const Component = motion[as];

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: prefersReducedMotion ? 0 : 0.04 } },
  };

  const word = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion ? REDUCED_TRANSITION : { duration: DURATION.base, ease: EASE_PREMIUM },
    },
  };

  return (
    <Component className={className} initial="hidden" animate="visible" variants={container}>
      {words.map((w, i) => (
        // Plain outer span keeps a real space character as a text-node sibling (not CSS
        // margin) so textContent/copy-paste/screen readers still see "word word", not
        // "wordword" — only the inner span animates.
        <span key={i}>
          <motion.span variants={word} style={{ display: "inline-block" }}>
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Component>
  );
}
