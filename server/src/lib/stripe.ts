import Stripe from "stripe";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

let client: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (client) return client;
  if (!env.STRIPE_SECRET_KEY) {
    throw new AppError("INTERNAL_ERROR", "Stripe is not configured — set STRIPE_SECRET_KEY.");
  }
  client = new Stripe(env.STRIPE_SECRET_KEY);
  return client;
}
