import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/objectId.js";
import { slugParamSchema } from "../../utils/slugParam.js";
import {
  createProductHandler,
  deleteProductHandler,
  getFeatured,
  getProduct,
  getProducts,
  getRelated,
  getReviews,
  searchProductsHandler,
  updateProductHandler,
} from "./products.controller.js";
import {
  createProductSchema,
  featuredProductsQuerySchema,
  listProductsQuerySchema,
  productReviewsQuerySchema,
  relatedProductsQuerySchema,
  searchProductsQuerySchema,
  updateProductSchema,
} from "./products.validation.js";

export const productsRouter = Router();

// Order matters: literal segments (`featured`, `search`) must be registered before the
// `:slug` catch-all, or Express would match them as a slug value instead.
productsRouter.get("/featured", validate({ query: featuredProductsQuerySchema }), getFeatured);
productsRouter.get("/search", validate({ query: searchProductsQuerySchema }), searchProductsHandler);
productsRouter.get("/", validate({ query: listProductsQuerySchema }), getProducts);
productsRouter.get("/:slug", validate({ params: slugParamSchema }), getProduct);
productsRouter.get(
  "/:slug/related",
  validate({ params: slugParamSchema, query: relatedProductsQuerySchema }),
  getRelated
);
productsRouter.get(
  "/:slug/reviews",
  validate({ params: slugParamSchema, query: productReviewsQuerySchema }),
  getReviews
);

productsRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ body: createProductSchema }),
  createProductHandler
);
productsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema(), body: updateProductSchema }),
  updateProductHandler
);
productsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "superadmin"),
  validate({ params: idParamSchema() }),
  deleteProductHandler
);
