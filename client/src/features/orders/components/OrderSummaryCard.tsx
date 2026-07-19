import { formatMoney } from "@/lib/money";
import type { Order } from "../api/orders.api";

export function OrderSummaryCard({ order }: { order: Order }) {
  return (
    <div className="rounded-lg bg-surface p-8 shadow-xs">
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

      <div className="mt-6 space-y-1 border-t border-border pt-4 text-body-sm text-ink-muted">
        <p>
          Payment: <span className="text-ink">{order.payment.status}</span>
        </p>
        <p>
          Fulfillment: <span className="text-ink">{order.fulfillment.status}</span>
        </p>
      </div>
    </div>
  );
}
