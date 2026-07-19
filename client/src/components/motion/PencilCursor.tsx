import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Feather } from "lucide-react";

/** Desktop-pointer-only animated quill cursor; disabled on touch and reduced-motion. */
export function PencilCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { damping: 26, stiffness: 350, mass: 0.4 });
  const springY = useSpring(y, { damping: 26, stiffness: 350, mass: 0.4 });

  useEffect(() => {
    const pointerFine = window.matchMedia("(pointer: fine)").matches;
    setEnabled(pointerFine && !prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;
    function handleMove(e: PointerEvent) {
      // Offset so the feather's nib (bottom-left of the icon) sits at the pointer tip,
      // not the icon's top-left corner.
      x.set(e.clientX - 4);
      y.set(e.clientY - 20);
    }
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[9999] text-gold drop-shadow-sm"
      style={{ x: springX, y: springY, rotate: -35, transformOrigin: "10% 90%" }}
    >
      <Feather size={24} strokeWidth={1.5} fill="none" />
    </motion.div>
  );
}
