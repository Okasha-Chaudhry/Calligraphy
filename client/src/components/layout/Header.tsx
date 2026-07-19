import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DURATION, EASE_PREMIUM } from "@/lib/motion";
import { logoutRequest } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useCartCount } from "@/features/cart/store/cartStore";

const NAV_LINK_CLASSES =
  "relative font-mono text-label uppercase text-ink-muted transition-colors duration-fast ease-premium hover:text-gold after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all after:duration-fast after:ease-premium hover:after:w-full";

const MOBILE_LINK_CLASSES = "block py-3 font-mono text-label uppercase text-ink-muted transition-colors duration-fast ease-premium hover:text-gold";

function useScrolledPast(threshold: number) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > threshold);
        ticking = false;
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status, user, clear } = useAuthStore();
  const cartCount = useCartCount();
  const scrolled = useScrolledPast(80);
  const isHome = location.pathname === "/";
  const isAdmin = status === "authenticated" && (user?.role === "admin" || user?.role === "superadmin");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile menu on route change so it doesn't stay open after navigating.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logoutRequest().catch(() => undefined);
    clear();
    navigate("/", { replace: true });
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-base ease-premium",
        scrolled || mobileOpen
          ? "border-b border-border bg-surface/80 shadow-sm backdrop-blur-md"
          : isHome
            ? "border-b border-transparent bg-transparent"
            : "border-b border-border bg-canvas shadow-xs"
      )}
    >
      <div className="container flex h-20 items-center justify-between gap-8">
        <div className="flex items-center gap-10">
          <Link to="/" className="font-mono text-label uppercase tracking-[0.2em] text-ink">
            Khadija
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/products" className={NAV_LINK_CLASSES}>
              Shop
            </Link>
            {isAdmin && (
              <>
                <Link to="/admin/products" className={NAV_LINK_CLASSES}>
                  Admin
                </Link>
                <Link to="/admin/coupons" className={NAV_LINK_CLASSES}>
                  Discounts
                </Link>
              </>
            )}
          </nav>
        </div>

        <nav className="hidden items-center gap-4 md:flex">
          <Link to="/cart" className={NAV_LINK_CLASSES}>
            Cart{cartCount > 0 && ` (${cartCount})`}
          </Link>

          {status === "loading" && <span className="text-body-sm text-ink-faint">Loading…</span>}

          {status === "authenticated" && user && (
            <>
              <Link to="/account" className={NAV_LINK_CLASSES}>
                Hi, {user.firstName}
                {!user.isEmailVerified && <span className="ml-2 text-warning">(unverified)</span>}
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          )}

          {status === "guest" && (
            <>
              <Link to="/login" className={NAV_LINK_CLASSES}>
                Sign in
              </Link>
              <Button variant="gold" size="sm" onClick={() => navigate("/register")}>
                Create account
              </Button>
            </>
          )}
        </nav>

        <div className="flex items-center gap-4 md:hidden">
          <Link to="/cart" className={cn(NAV_LINK_CLASSES, "after:hidden")}>
            Cart{cartCount > 0 && ` (${cartCount})`}
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className="text-ink"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_PREMIUM }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <nav className="container flex flex-col divide-y divide-border py-2">
              <Link to="/products" className={MOBILE_LINK_CLASSES}>
                Shop
              </Link>
              {isAdmin && (
                <>
                  <Link to="/admin/products" className={MOBILE_LINK_CLASSES}>
                    Admin
                  </Link>
                  <Link to="/admin/coupons" className={MOBILE_LINK_CLASSES}>
                    Discounts
                  </Link>
                </>
              )}

              {status === "authenticated" && user && (
                <div className="py-3">
                  <Link to="/account" className="block text-body-sm text-ink-muted hover:text-gold">
                    Hi, {user.firstName}
                    {!user.isEmailVerified && <span className="ml-2 text-warning">(unverified)</span>}
                  </Link>
                  <Button variant="outline" size="sm" className="mt-3" onClick={handleLogout}>
                    Log out
                  </Button>
                </div>
              )}

              {status === "guest" && (
                <div className="flex items-center justify-between py-3">
                  <Link to="/login" className="font-mono text-label uppercase text-ink-muted hover:text-gold">
                    Sign in
                  </Link>
                  <Button variant="gold" size="sm" onClick={() => navigate("/register")}>
                    Create account
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
