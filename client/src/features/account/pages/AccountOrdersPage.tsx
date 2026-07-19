import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatMoney } from "@/lib/money";
import { fetchMyOrders } from "../api/account.api";
import type { Order } from "@/features/orders/api/orders.api";

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOrders()
      .then((res) => setOrders(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-display text-heading-2 text-ink">Order history</h2>
      {loading && <p className="mt-6 text-body-sm text-ink-muted">Loading…</p>}
      <div className="mt-6 space-y-3">
        {orders?.map((order) => (
          <Link
            key={order._id}
            to={`/account/orders/${order.orderNumber}`}
            className="block rounded-lg border border-border p-4 transition-colors duration-fast ease-premium hover:border-gold"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-body text-ink">{order.orderNumber}</p>
                <p className="mt-1 text-body-sm text-ink-muted">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                  {order.items.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-body text-ink">{formatMoney(order.pricing.total, order.pricing.currency)}</p>
                <p className="mt-1 text-body-sm text-ink-muted">
                  {order.payment.status} · {order.fulfillment.status}
                </p>
              </div>
            </div>
          </Link>
        ))}
        {orders && orders.length === 0 && <p className="text-body-sm text-ink-muted">No orders yet.</p>}
      </div>
    </div>
  );
}
