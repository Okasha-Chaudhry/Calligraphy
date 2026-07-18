import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import { requireParam } from "../../utils/params.js";
import {
  createProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
  listProducts,
  updateProduct,
} from "./products.service.js";
import type { ListProductsQuery } from "./products.validation.js";

export const getProducts = asyncHandler(async (req, res) => {
  const query = req.query as unknown as ListProductsQuery;
  const { items, total } = await listProducts(query);
  res.status(200).json({
    success: true,
    data: { products: items },
    meta: { page: query.page, limit: query.limit, total },
  });
});

export const searchProductsHandler = getProducts;

export const getFeatured = asyncHandler(async (req, res) => {
  const { limit } = req.query as unknown as { limit: number };
  const products = await getFeaturedProducts(limit);
  res.status(200).json({ success: true, data: { products } });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductBySlug(requireParam(req, "slug"));
  res.status(200).json({ success: true, data: { product } });
});

export const getRelated = asyncHandler(async (req, res) => {
  const { limit } = req.query as unknown as { limit: number };
  const products = await getRelatedProducts(requireParam(req, "slug"), limit);
  res.status(200).json({ success: true, data: { products } });
});

export const getReviews = asyncHandler(async (req, res) => {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const { items, total } = await getProductReviews(requireParam(req, "slug"), page, limit);
  res.status(200).json({ success: true, data: { reviews: items }, meta: { page, limit, total } });
});

export const createProductHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  const product = await createProduct(req.body, req.user.sub);
  res.status(201).json({ success: true, data: { product } });
});

export const updateProductHandler = asyncHandler(async (req, res) => {
  const product = await updateProduct(requireParam(req, "id"), req.body);
  res.status(200).json({ success: true, data: { product } });
});

export const deleteProductHandler = asyncHandler(async (req, res) => {
  await deleteProduct(requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});
