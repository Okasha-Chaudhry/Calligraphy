import { useState, type FormEvent } from "react";
import { Instagram, Facebook, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/store/authStore";

const SOCIAL_LINKS = [
  { icon: Instagram, label: "Instagram", href: "#" },
  { icon: Facebook, label: "Facebook", href: "#" },
  { icon: Twitter, label: "Twitter", href: "#" },
];

export function Footer() {
  const { status, user } = useAuthStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    // No newsletter backend yet — this is a client-side acknowledgement only.
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="border-t border-gold-line bg-ink text-canvas">
      <div className="container grid gap-12 py-24 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <div>
          <Link to="/" className="font-mono text-label uppercase tracking-[0.2em] text-canvas">
            Khadija
          </Link>
          <p className="mt-4 max-w-xs text-body-sm text-canvas/70">
            Handmade calligraphy art, written stroke by stroke — original pieces, custom
            commissions, and fine art prints.
          </p>
          <div className="mt-6 flex gap-4">
            {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="text-canvas/70 transition-colors duration-fast ease-premium hover:text-gold"
              >
                <Icon size={18} strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-label uppercase text-canvas/70">Shop</p>
          <nav className="mt-4 flex flex-col gap-3">
            <Link to="/products" className="text-body-sm text-canvas/90 hover:text-gold">
              All products
            </Link>
            <Link to="/cart" className="text-body-sm text-canvas/90 hover:text-gold">
              Cart
            </Link>
            <Link to="/track-order" className="text-body-sm text-canvas/90 hover:text-gold">
              Track an order
            </Link>
          </nav>
        </div>

        <div>
          <p className="font-mono text-label uppercase text-canvas/70">Account</p>
          <nav className="mt-4 flex flex-col gap-3">
            {status === "authenticated" && user ? (
              <>
                <Link to="/account" className="text-body-sm text-canvas/90 hover:text-gold">
                  My account
                </Link>
                <Link to="/account/orders" className="text-body-sm text-canvas/90 hover:text-gold">
                  My orders
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-body-sm text-canvas/90 hover:text-gold">
                  Sign in
                </Link>
                <Link to="/register" className="text-body-sm text-canvas/90 hover:text-gold">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>

        <div>
          <p className="font-display text-heading-3 italic text-canvas">Stay in the studio</p>
          <p className="mt-3 text-body-sm text-canvas/70">
            New pieces and commission openings, occasionally — no spam.
          </p>
          {subscribed ? (
            <p className="mt-4 text-body-sm text-gold">Thank you — you're on the list.</p>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded border border-canvas/30 bg-transparent px-3 py-2 text-body-sm text-canvas outline-none placeholder:text-canvas/40 focus:border-gold"
              />
              <Button type="submit" variant="gold" size="sm">
                Join
              </Button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-canvas/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-body-sm text-canvas/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Khadija. All rights reserved.</p>
          <p>Handmade with ink, patience, and a steady hand.</p>
        </div>
      </div>
    </footer>
  );
}
