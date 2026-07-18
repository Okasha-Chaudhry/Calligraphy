import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import { createTagHandler, deleteTagHandler, getTags } from "./tags.controller.js";
import { createTagSchema } from "./tags.validation.js";

export const tagsRouter = Router();

tagsRouter.get("/", getTags);
tagsRouter.post("/", requireAuth, requireRole("admin", "superadmin"), validate({ body: createTagSchema }), createTagHandler);
tagsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema() }),
  deleteTagHandler
);
