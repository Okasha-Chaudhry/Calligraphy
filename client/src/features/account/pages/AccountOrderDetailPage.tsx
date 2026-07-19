import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getApiError } from "@/lib/api/client";
import { OrderSummaryCard } from "@/features/orders/components/OrderSummaryCard";
import { fetchOrderByNumber } from "../api/account.api";
import type { Order } from "@/features/orders/api/orders.api";

export default function AccountOrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetchOrderByNumber(orderNumber)
      .then(setOrder)
      .catch((err) => setError(getApiError(err)?.message ?? "Couldn't load this order."))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  return (
    <div>
      <Link to="/account/orders" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
        ← Back to orders
      </Link>

      {loading && <p className="mt-6 text-body-sm text-ink-muted">Loading…</p>}
      {error && <p className="mt-6 text-body-sm text-danger">{error}</p>}

      {order && (
        <div className="mt-6 max-w-2xl">
          <h2 className="font-display text-heading-2 text-ink">Order {order.orderNumber}</h2>
          <p className="mt-2 text-body-sm text-ink-muted">
            Placed {new Date(order.createdAt).toLocaleDateString()}
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="font-mono text-label uppercase text-ink-muted">Shipping address</p>
              <p className="mt-2 text-body-sm text-ink">
                {order.shippingAddress.fullName}
                <br />
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                <br />
                {order.shippingAddress.country}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <OrderSummaryCard order={order} />
          </div>
        </div>
      )}
    </div>
  );
}
