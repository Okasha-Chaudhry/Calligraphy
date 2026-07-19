import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import type { CreateIntentInput } from "./payments.validation.js";
import { constructWebhookEvent, createPaymentIntentForOrder, handleWebhookEvent } from "./payments.service.js";

export const createIntent = asyncHandler(async (req, res) => {
  const { orderId } = req.body as CreateIntentInput;
  const result = await createPaymentIntentForOrder(orderId);
  res.status(201).json({ success: true, data: result });
});

export const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["stripe-signature"];
  if (typeof signature !== "string") throw new AppError("VALIDATION_ERROR", "Missing stripe-signature header");

  // req.body is a raw Buffer here — this route is mounted with express.raw(), not
  // express.json(), because Stripe's signature verification needs the exact original
  // byte payload, not a re-serialized parsed object.
  const event = constructWebhookEvent(req.body as Buffer, signature);
  await handleWebhookEvent(event);
  res.status(200).json({ received: true });
});
