import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import { slugParamSchema } from "../../utils/slugParam.js";
import {
  createCollectionHandler,
  deleteCollectionHandler,
  getCollection,
  getCollectionProducts,
  getCollections,
  updateCollectionHandler,
} from "./collections.controller.js";
import { collectionProductsQuerySchema, createCollectionSchema, updateCollectionSchema } from "./collections.validation.js";

export const collectionsRouter = Router();

collectionsRouter.get("/", getCollections);
collectionsRouter.get("/:slug", validate({ params: slugParamSchema }), getCollection);
collectionsRouter.get(
  "/:slug/products",
  validate({ params: slugParamSchema, query: collectionProductsQuerySchema }),
  getCollectionProducts
);

collectionsRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ body: createCollectionSchema }),
  createCollectionHandler
);
collectionsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema(), body: updateCollectionSchema }),
  updateCollectionHandler
);
collectionsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema() }),
  deleteCollectionHandler
);
