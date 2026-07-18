import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { logoutRequest } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useCartCount } from "@/features/cart/store/cartStore";

export function Header() {
  const navigate = useNavigate();
  const { status, user, clear } = useAuthStore();
  const cartCount = useCartCount();

  const handleLogout = async () => {
    await logoutRequest().catch(() => undefined);
    clear();
    navigate("/", { replace: true });
  };

  return (
    <header className="border-b border-border bg-canvas">
      <div className="container flex h-20 items-center justify-between">
        <Link to="/" className="font-mono text-label uppercase tracking-[0.2em] text-ink">
          Atelier Noir
        </Link>

        <Link to="/products" className="font-mono text-label uppercase text-ink-muted hover:text-gold">
          Shop
        </Link>

        <nav className="flex items-center gap-4">
          <Link to="/cart" className="font-mono text-label uppercase text-ink-muted hover:text-gold">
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
              <Link to="/login" className="font-mono text-label uppercase text-ink-muted hover:text-gold">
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
