import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import {
  createCouponHandler,
  deleteCouponHandler,
  getCoupons,
  updateCouponHandler,
} from "./coupons.controller.js";
import { createCouponSchema, listCouponsQuerySchema, updateCouponSchema } from "./coupons.validation.js";

export const couponsAdminRouter = Router();

couponsAdminRouter.use(requireAuth, requireRole("admin", "superadmin"));

couponsAdminRouter.get("/", validate({ query: listCouponsQuerySchema }), getCoupons);
couponsAdminRouter.post("/", validate({ body: createCouponSchema }), createCouponHandler);
couponsAdminRouter.patch("/:id", validate({ params: idParamSchema(), body: updateCouponSchema }), updateCouponHandler);
couponsAdminRouter.delete("/:id", validate({ params: idParamSchema() }), deleteCouponHandler);
