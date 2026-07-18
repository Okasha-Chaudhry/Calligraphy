import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { validateCouponHandler } from "./coupons.controller.js";
import { validateCouponSchema } from "./coupons.validation.js";

export const couponsRouter = Router();

couponsRouter.post("/validate", validate({ body: validateCouponSchema }), validateCouponHandler);
