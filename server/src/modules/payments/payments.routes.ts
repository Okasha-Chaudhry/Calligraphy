import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { createIntentSchema } from "./payments.validation.js";
import { createIntent } from "./payments.controller.js";

// The webhook route is intentionally NOT here — it needs express.raw() body parsing
// mounted before the global express.json() middleware, so it's wired directly in app.ts.
export const paymentsRouter = Router();

paymentsRouter.post("/create-intent", validate({ body: createIntentSchema }), createIntent);
