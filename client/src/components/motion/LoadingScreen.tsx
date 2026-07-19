import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_PREMIUM } from "@/lib/motion";

const SESSION_KEY = "khadija:loading-shown";

/**
 * Simplified stand-in for docs/DESIGN_SYSTEM.md §7's SVG stroke-draw wordmark —
 * no vector logo asset exists in the repo, so this fades/scales the text wordmark
 * instead of drawing a stroke path. Once per browser session.
 */
export function LoadingScreen() {
  const prefersReducedMotion = useReducedMotion();
  // Lazy initializer only reads the flag, never writes it — safe to run twice under
  // React 18 StrictMode's dev-mode double-invoke.
  const [visible, setVisible] = useState(() => !prefersReducedMotion && !sessionStorage.getItem(SESSION_KEY));

  useEffect(() => {
    // Deliberately NOT gated on "have we already written the flag" — StrictMode's
    // dev double-invoke (mount -> cleanup -> mount) would cancel the first timer and
    // then skip creating a replacement one, leaving `visible` stuck true forever.
    // Always (re)creating the timer here whenever `visible` is true keeps this correct
    // under both single and double invocation.
    if (!visible) return;
    sessionStorage.setItem(SESSION_KEY, "1");
    const timer = setTimeout(() => setVisible(false), DURATION.cinematic * 1000);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-canvas"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: DURATION.base, ease: EASE_PREMIUM } }}
        >
          <motion.p
            className="font-mono text-label uppercase tracking-[0.2em] text-ink"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.cinematic * 0.6, ease: EASE_PREMIUM }}
          >
            Khadija
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
