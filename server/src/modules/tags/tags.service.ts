import { Tag } from "../../models/Tag.model.js";
import { Product } from "../../models/Product.model.js";
import { AppError } from "../../utils/AppError.js";
import { slugify } from "../../utils/slugify.js";
import type { CreateTagInput } from "./tags.validation.js";

export async function listTags() {
  return Tag.find().sort({ name: 1 });
}

export async function createTag(input: CreateTagInput) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);
  const existing = await Tag.findOne({ slug });
  if (existing) throw new AppError("CONFLICT", "A tag with this slug already exists");
  return Tag.create({ name: input.name, slug });
}

export async function deleteTag(id: string): Promise<void> {
  const tag = await Tag.findById(id);
  if (!tag) throw new AppError("NOT_FOUND", "Tag not found");

  const inUse = await Product.exists({ tags: id });
  if (inUse) throw new AppError("CONFLICT", "Tag is assigned to products and cannot be deleted");

  await tag.deleteOne();
}
