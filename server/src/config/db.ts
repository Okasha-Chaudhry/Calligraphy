import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../lib/logger.js";

/**
 * Connection wiring only — no models exist yet (Phase 1). Safe to call with no
 * MONGODB_URI configured: it logs a warning and the server still boots so the health
 * route and future non-DB routes keep working during early scaffolding.
 */
export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    logger.warn("MONGODB_URI not set — skipping database connection (expected until Phase 1 credentials are provided).");
    return;
  }

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info("MongoDB connected");
  } catch (err) {
    logger.error({ err }, "MongoDB connection failed");
    throw err;
  }
}
