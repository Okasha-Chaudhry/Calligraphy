import type Stripe from "stripe";
import { Order } from "../../models/Order.model.js";
import { AppError } from "../../utils/AppError.js";
import { getStripeClient } from "../../lib/stripe.js";
import { env } from "../../config/env.js";

export async function createPaymentIntentForOrder(orderId: string): Promise<{ clientSecret: string }> {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError("NOT_FOUND", "Order not found");
  if (order.payment!.status !== "pending") {
    throw new AppError("CONFLICT", "This order is not awaiting payment");
  }
  if (order.payment!.paymentIntentId) {
    // Already has an intent (e.g. user refreshed the payment step) — reuse it rather
    // than creating an orphaned second PaymentIntent for the same order.
    const stripe = getStripeClient();
    const existing = await stripe.paymentIntents.retrieve(order.payment!.paymentIntentId);
    if (existing.client_secret) return { clientSecret: existing.client_secret };
  }

  const stripe = getStripeClient();
  const intent = await stripe.paymentIntents.create({
    amount: order.pricing!.total,
    currency: order.pricing!.currency.toLowerCase(),
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    automatic_payment_methods: { enabled: true },
  });

  order.payment!.paymentIntentId = intent.id;
  await order.save();

  if (!intent.client_secret) {
    throw new AppError("INTERNAL_ERROR", "Stripe did not return a client secret for this payment intent");
  }
  return { clientSecret: intent.client_secret };
}

export function constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError("INTERNAL_ERROR", "Stripe webhook secret is not configured.");
  }
  const stripe = getStripeClient();
  return stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
}

export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  if (event.type === "payment_intent.succeeded" || event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const order = await Order.findOne({ "payment.paymentIntentId": intent.id });
    if (!order) return;

    const nextStatus = event.type === "payment_intent.succeeded" ? "paid" : "failed";
    if (order.payment!.status === nextStatus) return; // already processed, webhook can retry-deliver

    order.payment!.status = nextStatus;
    if (nextStatus === "paid") order.payment!.paidAt = new Date();
    order.statusHistory.push({ status: `payment:${nextStatus}`, changedAt: new Date() });
    await order.save();
  }
}
