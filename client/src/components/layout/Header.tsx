import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { logoutRequest } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useCartCount } from "@/features/cart/store/cartStore";

const NAV_LINK_CLASSES =
  "relative font-mono text-label uppercase text-ink-muted transition-colors duration-fast ease-premium hover:text-gold after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all after:duration-fast after:ease-premium hover:after:w-full";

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

  const handleLogout = async () => {
    await logoutRequest().catch(() => undefined);
    clear();
    navigate("/", { replace: true });
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-base ease-premium",
        scrolled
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

          <nav className="flex items-center gap-6">
            <Link to="/products" className={NAV_LINK_CLASSES}>
              Shop
            </Link>
            {status === "authenticated" && (user?.role === "admin" || user?.role === "superadmin") && (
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

        <nav className="flex items-center gap-4">
          <Link to="/cart" className={NAV_LINK_CLASSES}>
            Cart{cartCount > 0 && ` (${cartCount})`}
          </Link>

          {status === "loading" && <span className="text-body-sm text-ink-faint">Loading…</span>}

          {status === "authenticated" && user && (
            <>
              <span className="text-body-sm text-ink-muted">
                Hi, {user.firstName}
                {!user.isEmailVerified && <span className="ml-2 text-warning">(unverified)</span>}
              </span>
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
      </div>
    </header>
  );
}
