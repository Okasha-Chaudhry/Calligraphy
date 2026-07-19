import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { DURATION, EASE_PREMIUM } from "@/lib/motion";
import { Reveal } from "@/components/motion/Reveal";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { useCartStore } from "../store/cartStore";
import { useValidatedCart } from "../hooks/useValidatedCart";

export default function CartPage() {
  useDocumentTitle("Your Cart");
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const { data, isLoading, isError } = useValidatedCart();

  if (items.length === 0) {
    return (
      <main className="container py-section-y-mobile lg:py-section-y-desktop text-center">
        <h1 className="font-display text-display-2 text-ink">Your cart is empty</h1>
        <Link to="/products" className="mt-6 inline-block font-mono text-label uppercase text-gold hover:text-gold-hover">
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <h1 className="font-display text-display-2 text-ink">Your Cart</h1>

      {isLoading && <p className="mt-8 text-body text-ink-muted">Checking prices and availability…</p>}
      {isError && <p className="mt-8 text-body text-danger">Couldn&apos;t load your cart. Please try again.</p>}

      {data && (
        <div className="mt-10 grid gap-12 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <AnimatePresence initial={false}>
              {data.items.map((item) => (
                <motion.div
                  key={`${item.productId}:${JSON.stringify(item.selectedOptions)}`}
                  layout
                  exit={{ opacity: 0, height: 0, paddingBottom: 0, marginTop: 0 }}
                  transition={{ duration: DURATION.base, ease: EASE_PREMIUM }}
                  className="flex gap-4 overflow-hidden border-b border-border pb-6"
                >
                <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded bg-surface">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <Link to={`/products/${item.slug}`} className="font-display text-heading-3 text-ink hover:text-gold">
                      {item.name}
                    </Link>
                    {Object.entries(item.selectedOptions).length > 0 && (
                      <p className="mt-1 text-body-sm text-ink-muted">
                        {Object.entries(item.selectedOptions)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(", ")}
                      </p>
                    )}
                    {!item.isActive && <p className="mt-1 text-body-sm text-danger">No longer available</p>}
                    {item.isActive && !item.inStock && (
                      <p className="mt-1 text-body-sm text-danger">
                        {item.availableStock && item.availableStock > 0
                          ? `Only ${item.availableStock} left — reduce quantity`
                          : "Out of stock"}
                      </p>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-4">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => setQuantity(item.productId, item.selectedOptions, Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 rounded border border-border-strong bg-canvas px-2 py-1 text-center text-body-sm text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.selectedOptions)}
                      className="font-mono text-body-sm uppercase text-ink-muted hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="font-mono text-body text-ink">{formatMoney(item.subtotal)}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <Reveal className="rounded-lg bg-surface p-8 shadow-xs lg:col-span-1">
            <h2 className="font-display text-heading-2 text-ink">Summary</h2>
            <div className="mt-6 flex justify-between text-body text-ink-muted">
              <span>Subtotal</span>
              <span className="font-mono text-ink">{formatMoney(data.subtotal)}</span>
            </div>
            <p className="mt-2 text-body-sm text-ink-faint">Shipping and tax are calculated at checkout.</p>
            {!data.isValid && (
              <p className="mt-4 text-body-sm text-danger">
                Some items need attention above before you can check out.
              </p>
            )}
            <Button
              variant="gold"
              size="full"
              className="mt-6"
              disabled={!data.isValid}
              onClick={() => navigate("/checkout")}
            >
              Proceed to checkout
            </Button>
          </Reveal>
        </div>
      )}
    </main>
  );
}
