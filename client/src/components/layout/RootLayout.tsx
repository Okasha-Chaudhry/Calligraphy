import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useLocation, useOutlet } from "react-router-dom";
import { bootstrapAuth } from "@/features/auth/bootstrapAuth";
import { LoadingScreen } from "@/components/motion/LoadingScreen";
import { PencilCursor } from "@/components/motion/PencilCursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function RootLayout() {
  const location = useLocation();
  // Capture the currently-matched route element once per render via useOutlet(), rather than
  // rendering a live <Outlet/> inside the animated wrapper. A live <Outlet/> re-resolves to
  // whatever route currently matches on every render — so the "exiting" PageTransition instance
  // that AnimatePresence keeps mounted during its exit animation would ALSO start rendering the
  // NEW route's page (since Outlet doesn't know it's inside a component that's mid-exit), causing
  // a second, delayed mount of the new page once the old wrapper's exit animation finishes and
  // unmounts it — silently wiping any form input typed in the interim. Capturing the element here
  // freezes the exiting wrapper's children to the OLD route's page for its whole exit animation.
  const element = useOutlet();

  useEffect(() => {
    // Silently re-establish the session from the httpOnly refresh cookie on first load —
    // the access token itself lives only in memory, so it never survives a page reload.
    void bootstrapAuth();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <LoadingScreen />
      <PencilCursor />
      <Header />
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>{element}</PageTransition>
        </AnimatePresence>
      </div>
      <Footer />
    </div>
  );
}
