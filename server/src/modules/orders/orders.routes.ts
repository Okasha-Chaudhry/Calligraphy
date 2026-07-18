import { Router } from "express";
import { optionalAuth } from "../../middlewares/optionalAuth.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { validate } from "../../middlewares/validate.js";
import {
  createOrderHandler,
  getInvoice,
  getMyOrders,
  getOrder,
  trackOrderHandler,
} from "./orders.controller.js";
import {
  createOrderSchema,
  listMyOrdersQuerySchema,
  optionalEmailQuerySchema,
  orderNumberParamsSchema,
  trackOrderQuerySchema,
} from "./orders.validation.js";

export const ordersRouter = Router();

// Guest checkout is allowed (docs: `user` is null for guest orders), so auth is optional
// here and enforced inside the service (either a session or `guestEmail` is required).
ordersRouter.post("/", optionalAuth, validate({ body: createOrderSchema }), createOrderHandler);

ordersRouter.get("/", requireAuth, validate({ query: listMyOrdersQuerySchema }), getMyOrders);

ordersRouter.get(
  "/track/:orderNumber",
  validate({ params: orderNumberParamsSchema, query: trackOrderQuerySchema }),
  trackOrderHandler
);

// Keyed by orderNumber (not the Mongo id) for consistency with the sibling routes above.
ordersRouter.get(
  "/:orderNumber/invoice",
  optionalAuth,
  validate({ params: orderNumberParamsSchema, query: optionalEmailQuerySchema }),
  getInvoice
);

ordersRouter.get(
  "/:orderNumber",
  optionalAuth,
  validate({ params: orderNumberParamsSchema, query: optionalEmailQuerySchema }),
  getOrder
);
