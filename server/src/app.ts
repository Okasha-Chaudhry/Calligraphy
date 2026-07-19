import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import { rateLimit } from "express-rate-limit";
import { pinoHttp } from "pino-http";

import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { usersRouter } from "./modules/users/users.routes.js";
import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { collectionsRouter } from "./modules/collections/collections.routes.js";
import { tagsRouter } from "./modules/tags/tags.routes.js";
import { productsRouter } from "./modules/products/products.routes.js";
import { cartRouter } from "./modules/cart/cart.routes.js";
import { couponsRouter } from "./modules/coupons/coupons.routes.js";
import { couponsAdminRouter } from "./modules/coupons/coupons.admin.routes.js";
import { ordersRouter } from "./modules/orders/orders.routes.js";
import { ordersAdminRouter } from "./modules/orders/orders.admin.routes.js";
import { uploadsRouter } from "./modules/uploads/uploads.routes.js";
import { paymentsRouter } from "./modules/payments/payments.routes.js";
import { stripeWebhook } from "./modules/payments/payments.controller.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );

  // Stripe webhook needs the exact raw request body to verify its signature — it must be
  // parsed with express.raw() and mounted BEFORE the global express.json() below, or the
  // JSON parser would consume/re-serialize the body and signature verification would fail.
  app.post("/api/v1/payments/webhook", express.raw({ type: "application/json" }), stripeWebhook);

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(compression());
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== "test" }));

  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use("/api", globalLimiter);

  app.use("/api/v1/health", healthRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", usersRouter);
  app.use("/api/v1/categories", categoriesRouter);
  app.use("/api/v1/collections", collectionsRouter);
  app.use("/api/v1/tags", tagsRouter);
  app.use("/api/v1/products", productsRouter);
  app.use("/api/v1/cart", cartRouter);
  app.use("/api/v1/coupons", couponsRouter);
  app.use("/api/v1/admin/coupons", couponsAdminRouter);
  app.use("/api/v1/orders", ordersRouter);
  app.use("/api/v1/admin/orders", ordersAdminRouter);
  app.use("/api/v1/uploads", uploadsRouter);
  app.use("/api/v1/payments", paymentsRouter);

  // Remaining feature routers (reviews, gift cards, blog, custom orders, admin
  // analytics, settings, contact) mount here in later Phase 1+ work.

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
