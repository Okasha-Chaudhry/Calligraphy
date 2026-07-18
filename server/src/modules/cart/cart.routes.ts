import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { validateCart } from "./cart.controller.js";
import { validateCartSchema } from "./cart.validation.js";

export const cartRouter = Router();

cartRouter.post("/validate", validate({ body: validateCartSchema }), validateCart);
