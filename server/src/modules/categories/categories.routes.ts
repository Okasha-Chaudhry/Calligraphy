import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import {
  createCategoryHandler,
  deleteCategoryHandler,
  getCategories,
  getCategory,
  updateCategoryHandler,
} from "./categories.controller.js";
import { createCategorySchema, slugParamsSchema, updateCategorySchema } from "./categories.validation.js";

export const categoriesRouter = Router();

categoriesRouter.get("/", getCategories);
categoriesRouter.get("/:slug", validate({ params: slugParamsSchema }), getCategory);

categoriesRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ body: createCategorySchema }),
  createCategoryHandler
);
categoriesRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema(), body: updateCategorySchema }),
  updateCategoryHandler
);
categoriesRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema() }),
  deleteCategoryHandler
);
