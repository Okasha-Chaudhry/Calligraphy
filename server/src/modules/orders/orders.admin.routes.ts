import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import { getAdminOrders, updateFulfillmentHandler, updatePaymentHandler } from "./orders.controller.js";
import { listAdminOrdersQuerySchema, updateFulfillmentSchema, updatePaymentSchema } from "./orders.validation.js";

export const ordersAdminRouter = Router();

ordersAdminRouter.use(requireAuth, requireRole("admin", "superadmin"));

ordersAdminRouter.get("/", validate({ query: listAdminOrdersQuerySchema }), getAdminOrders);
ordersAdminRouter.patch(
  "/:id/fulfillment",
  validate({ params: idParamSchema(), body: updateFulfillmentSchema }),
  updateFulfillmentHandler
);
ordersAdminRouter.patch(
  "/:id/payment",
  validate({ params: idParamSchema(), body: updatePaymentSchema }),
  updatePaymentHandler
);
