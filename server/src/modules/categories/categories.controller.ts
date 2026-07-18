import { asyncHandler } from "../../utils/asyncHandler.js";
import { requireParam } from "../../utils/params.js";
import { createCategory, deleteCategory, getCategoryBySlug, listCategories, updateCategory } from "./categories.service.js";

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await listCategories();
  res.status(200).json({ success: true, data: { categories } });
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await getCategoryBySlug(requireParam(req, "slug"));
  res.status(200).json({ success: true, data: { category } });
});

export const createCategoryHandler = asyncHandler(async (req, res) => {
  const category = await createCategory(req.body);
  res.status(201).json({ success: true, data: { category } });
});

export const updateCategoryHandler = asyncHandler(async (req, res) => {
  const category = await updateCategory(requireParam(req, "id"), req.body);
  res.status(200).json({ success: true, data: { category } });
});

export const deleteCategoryHandler = asyncHandler(async (req, res) => {
  await deleteCategory(requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});
