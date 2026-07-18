import { Collection } from "../../models/Collection.model.js";
import { Product } from "../../models/Product.model.js";
import { AppError } from "../../utils/AppError.js";
import { slugify } from "../../utils/slugify.js";
import type { CreateCollectionInput, UpdateCollectionInput } from "./collections.validation.js";

export async function listCollections() {
  return Collection.find({ isActive: true }).sort({ order: 1, name: 1 });
}

export async function getCollectionBySlug(slug: string) {
  const collection = await Collection.findOne({ slug, isActive: true });
  if (!collection) throw new AppError("NOT_FOUND", "Collection not found");
  return collection;
}

export async function listCollectionProducts(slug: string, page: number, limit: number) {
  const collection = await getCollectionBySlug(slug);
  const filter = { collections: collection._id, isActive: true };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { collection, items, total };
}

async function ensureUniqueSlug(slug: string, excludeId?: string): Promise<void> {
  const existing = await Collection.findOne({ slug, _id: { $ne: excludeId } });
  if (existing) throw new AppError("CONFLICT", "A collection with this slug already exists");
}

export async function createCollection(input: CreateCollectionInput) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);
  await ensureUniqueSlug(slug);
  return Collection.create({ ...input, slug });
}

export async function updateCollection(id: string, input: UpdateCollectionInput) {
  const collection = await Collection.findById(id);
  if (!collection) throw new AppError("NOT_FOUND", "Collection not found");

  const { slug, name, ...rest } = input;
  const nextSlug = slug ? slugify(slug) : name ? slugify(name) : undefined;
  if (nextSlug && nextSlug !== collection.slug) {
    await ensureUniqueSlug(nextSlug, id);
    collection.slug = nextSlug;
  }
  if (name !== undefined) collection.name = name;

  collection.set(rest);
  await collection.save();
  return collection;
}

export async function deleteCollection(id: string): Promise<void> {
  const collection = await Collection.findById(id);
  if (!collection) throw new AppError("NOT_FOUND", "Collection not found");

  const inUse = await Product.exists({ collections: id });
  if (inUse) throw new AppError("CONFLICT", "Collection has products assigned to it and cannot be deleted");

  await collection.deleteOne();
}
