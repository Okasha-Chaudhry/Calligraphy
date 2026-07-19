import { useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import { getStripe } from "@/lib/stripe";
import type { Order } from "../api/orders.api";

interface StripePaymentStepProps {
  clientSecret: string;
  order: Order;
  onSuccess: () => void;
}

function PaymentForm({ order, onSuccess }: { order: Order; onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePay() {
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/order-confirmation` },
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed. Please try another card.");
      setSubmitting(false);
      return;
    }

    onSuccess();
  }

  return (
    <div className="space-y-6">
      <PaymentElement />
      {error && <p className="text-body-sm text-danger">{error}</p>}
      <Button variant="gold" size="full" disabled={!stripe || submitting} onClick={handlePay}>
        {submitting ? "Processing…" : `Pay ${order.orderNumber}`}
      </Button>
    </div>
  );
}

export function StripePaymentStep({ clientSecret, order, onSuccess }: StripePaymentStepProps) {
  return (
    <Reveal className="mx-auto max-w-lg rounded-lg bg-surface p-8 shadow-xs">
      <h2 className="font-display text-heading-2 text-ink">Payment</h2>
      <p className="mt-2 text-body-sm text-ink-muted">
        Order {order.orderNumber} — total due is shown below.
      </p>
      <div className="mt-6">
        <Elements stripe={getStripe()} options={{ clientSecret }}>
          <PaymentForm order={order} onSuccess={onSuccess} />
        </Elements>
      </div>
    </Reveal>
  );
}
