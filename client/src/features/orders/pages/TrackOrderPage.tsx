import { useState, type FormEvent } from "react";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { Reveal } from "@/components/motion/Reveal";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { trackOrder } from "@/features/account/api/account.api";
import { OrderSummaryCard } from "../components/OrderSummaryCard";
import type { Order } from "../api/orders.api";

export default function TrackOrderPage() {
  useDocumentTitle("Track Your Order");
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      setOrder(await trackOrder(orderNumber.trim(), email.trim()));
    } catch (err) {
      setError(getApiError(err)?.message ?? "Couldn't find an order matching those details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <Reveal className="mx-auto max-w-lg text-center">
        <h1 className="font-display text-display-2 text-ink">Track your order</h1>
        <p className="mt-4 text-body text-ink-muted">
          Enter your order number and the email address used at checkout.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-10 max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FloatingInput
            label="Order number"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
          <FloatingInput label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />

          {error && <p className="text-body-sm text-danger">{error}</p>}

          <Button type="submit" variant="gold" size="full" disabled={loading}>
            {loading ? "Searching…" : "Track order"}
          </Button>
        </form>
      </Reveal>

      {order && (
        <Reveal className="mx-auto mt-12 max-w-lg">
          <OrderSummaryCard order={order} />
        </Reveal>
      )}
    </main>
  );
}
