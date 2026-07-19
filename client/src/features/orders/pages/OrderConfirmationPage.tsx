import { Link, useLocation } from "react-router-dom";
import { Reveal } from "@/components/motion/Reveal";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { OrderSummaryCard } from "../components/OrderSummaryCard";
import type { Order } from "../api/orders.api";

export default function OrderConfirmationPage() {
  useDocumentTitle("Order Confirmed");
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

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-2xl">
        <OrderSummaryCard order={order} />
      </Reveal>

      <div className="mt-10 text-center">
        <Link to="/products" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
