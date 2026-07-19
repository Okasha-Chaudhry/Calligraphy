import { Link, useLocation } from "react-router-dom";
import { formatMoney } from "@/lib/money";
import { Reveal } from "@/components/motion/Reveal";
import type { Order } from "../api/orders.api";

export default function OrderConfirmationPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <main className="container py-section-y-mobile lg:py-section-y-desktop text-center">
        <h1 className="font-display text-display-2 text-ink">Order placed</h1>
        <p className="mt-4 text-body text-ink-muted">
          We couldn&apos;t find the order details on this page (it only shows right after checkout), but if payment
          succeeded you&apos;ll receive a confirmation email with your order number.
        </p>
        <Link to="/" className="mt-8 inline-block font-mono text-label uppercase text-gold hover:text-gold-hover">
          Back to home
        </Link>
      </main>
    );
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-label uppercase text-gold">Thank you</p>
        <h1 className="mt-2 font-display text-display-2 text-ink">Your order is in</h1>
        <p className="mt-4 text-body text-ink-muted">
          Order <span className="font-mono text-ink">{order.orderNumber}</span> has been received and is{" "}
          {order.payment.status === "paid" ? "paid" : "awaiting payment confirmation"}.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-2xl rounded-lg bg-surface p-8 shadow-xs">
        <h2 className="font-display text-heading-2 text-ink">Items</h2>
        <div className="mt-4 space-y-2">
          {order.items.map((item, index) => (
            <div key={`${item.product}-${index}`} className="flex justify-between text-body text-ink-muted">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span className="font-mono text-ink">{formatMoney(item.subtotal, order.pricing.currency)}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 border-t border-border pt-4 text-body">
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span>
            <span className="font-mono text-ink">{formatMoney(order.pricing.subtotal, order.pricing.currency)}</span>
          </div>
          {order.pricing.discount > 0 && (
            <div className="flex justify-between text-success">
              <span>Discount</span>
              <span className="font-mono">-{formatMoney(order.pricing.discount, order.pricing.currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-ink-muted">
            <span>Shipping</span>
            <span className="font-mono text-ink">{formatMoney(order.pricing.shippingFee, order.pricing.currency)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>Tax</span>
            <span className="font-mono text-ink">{formatMoney(order.pricing.tax, order.pricing.currency)}</span>
          </div>
          <div className="flex justify-between font-mono text-heading-3 text-ink">
            <span>Total</span>
            <span>{formatMoney(order.pricing.total, order.pricing.currency)}</span>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 text-center">
        <Link to="/products" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
