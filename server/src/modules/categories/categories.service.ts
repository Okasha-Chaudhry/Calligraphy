import { Category, type CategoryAttrs } from "../../models/Category.model.js";
import { Product } from "../../models/Product.model.js";
import { AppError } from "../../utils/AppError.js";
import { slugify } from "../../utils/slugify.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "./categories.validation.js";

export async function listCategories() {
  return Category.find({ isActive: true }).sort({ order: 1, name: 1 });
}

export async function getCategoryBySlug(slug: string) {
  const category = await Category.findOne({ slug, isActive: true });
  if (!category) throw new AppError("NOT_FOUND", "Category not found");
  return category;
}

async function ensureUniqueSlug(slug: string, excludeId?: string): Promise<void> {
  const existing = await Category.findOne({ slug, _id: { $ne: excludeId } });
  if (existing) throw new AppError("CONFLICT", "A category with this slug already exists");
}

export async function createCategory(input: CreateCategoryInput) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);
  await ensureUniqueSlug(slug);

  if (input.parent) {
    const parentExists = await Category.exists({ _id: input.parent });
    if (!parentExists) throw new AppError("VALIDATION_ERROR", "Parent category not found");
  }

  return Category.create({ ...input, slug } as Partial<CategoryAttrs>);
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const category = await Category.findById(id);
  if (!category) throw new AppError("NOT_FOUND", "Category not found");

  if (input.parent) {
    if (input.parent === id) throw new AppError("VALIDATION_ERROR", "A category cannot be its own parent");
    const parentExists = await Category.exists({ _id: input.parent });
    if (!parentExists) throw new AppError("VALIDATION_ERROR", "Parent category not found");
  }

  const nextSlug = input.slug ? slugify(input.slug) : input.name ? slugify(input.name) : undefined;
  if (nextSlug && nextSlug !== category.slug) {
    await ensureUniqueSlug(nextSlug, id);
    category.slug = nextSlug;
  }

  if (input.name !== undefined) category.name = input.name;
  if (input.description !== undefined) category.description = input.description;
  if (input.image !== undefined) category.image = input.image;
  if (input.parent !== undefined) category.set("parent", input.parent);
  if (input.order !== undefined) category.order = input.order;
  if (input.isActive !== undefined) category.isActive = input.isActive;
  if (input.seo !== undefined) category.seo = input.seo;

  await category.save();
  return category;
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await Category.findById(id);
  if (!category) throw new AppError("NOT_FOUND", "Category not found");

  const inUse = await Product.exists({ category: id });
  if (inUse) throw new AppError("CONFLICT", "Category has products assigned to it and cannot be deleted");

  await category.deleteOne();
}
