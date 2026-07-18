import type { FilterQuery } from "mongoose";
import { Product, type ProductAttrs } from "../../models/Product.model.js";
import { Category } from "../../models/Category.model.js";
import { Collection } from "../../models/Collection.model.js";
import { Tag } from "../../models/Tag.model.js";
import { Review } from "../../models/Review.model.js";
import { AppError } from "../../utils/AppError.js";
import { slugify } from "../../utils/slugify.js";
import type { CreateProductInput, ListProductsQuery, UpdateProductInput } from "./products.validation.js";

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  price: { price: 1 },
  "-price": { price: -1 },
  createdAt: { createdAt: 1 },
  "-createdAt": { createdAt: -1 },
  name: { name: 1 },
  "-name": { name: -1 },
  ratingsAverage: { ratingsAverage: 1 },
  "-ratingsAverage": { ratingsAverage: -1 },
};

async function buildListFilter(query: ListProductsQuery): Promise<FilterQuery<ProductAttrs>> {
  const filter: FilterQuery<ProductAttrs> = { isActive: true };

  if (query.category) {
    const category = await Category.findOne({ slug: query.category }).select("_id");
    filter.category = category ? category._id : null;
  }
  if (query.collection) {
    const collection = await Collection.findOne({ slug: query.collection }).select("_id");
    filter.collections = collection ? collection._id : null;
  }
  if (query.tag) {
    const tag = await Tag.findOne({ slug: query.tag }).select("_id");
    filter.tags = tag ? tag._id : null;
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
  }
  if (query.inStock) {
    filter.$or = [{ trackInventory: false }, { stock: { $gt: 0 } }];
  }
  if (query.q) {
    filter.$text = { $search: query.q };
  }

  return filter;
}

export async function listProducts(query: ListProductsQuery) {
  const filter = await buildListFilter(query);
  const sort = (query.sort && SORT_MAP[query.sort]) || { createdAt: -1 };
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(query.limit),
    Product.countDocuments(filter),
  ]);

  return { items, total };
}

export async function getProductBySlug(slug: string) {
  const product = await Product.findOne({ slug, isActive: true });
  if (!product) throw new AppError("NOT_FOUND", "Product not found");
  return product;
}

export async function getRelatedProducts(slug: string, limit: number) {
  const product = await getProductBySlug(slug);
  return Product.find({ category: product.category, isActive: true, _id: { $ne: product._id } })
    .sort({ ratingsAverage: -1, createdAt: -1 })
    .limit(limit);
}

export async function getFeaturedProducts(limit: number) {
  return Product.find({ isActive: true, isFeatured: true }).sort({ createdAt: -1 }).limit(limit);
}

export async function getProductReviews(slug: string, page: number, limit: number) {
  const product = await getProductBySlug(slug);
  const filter = { product: product._id, isApproved: true };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "firstName lastName avatar"),
    Review.countDocuments(filter),
  ]);

  return { items, total };
}

export async function createProduct(input: CreateProductInput, createdBy: string) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);

  const [slugClash, skuClash, categoryExists] = await Promise.all([
    Product.findOne({ slug }).select("_id"),
    Product.findOne({ sku: input.sku }).select("_id"),
    Category.exists({ _id: input.category }),
  ]);

  if (slugClash) throw new AppError("CONFLICT", "A product with this slug already exists");
  if (skuClash) throw new AppError("CONFLICT", "A product with this SKU already exists");
  if (!categoryExists) throw new AppError("VALIDATION_ERROR", "Category not found");

  return Product.create({ ...input, slug, createdBy });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const product = await Product.findById(id);
  if (!product) throw new AppError("NOT_FOUND", "Product not found");

  const { slug, name, sku, category, ...rest } = input;

  const nextSlug = slug ? slugify(slug) : name ? slugify(name) : undefined;
  if (nextSlug && nextSlug !== product.slug) {
    const clash = await Product.findOne({ slug: nextSlug, _id: { $ne: id } }).select("_id");
    if (clash) throw new AppError("CONFLICT", "A product with this slug already exists");
    product.slug = nextSlug;
  }

  if (sku && sku !== product.sku) {
    const clash = await Product.findOne({ sku, _id: { $ne: id } }).select("_id");
    if (clash) throw new AppError("CONFLICT", "A product with this SKU already exists");
    product.sku = sku;
  }

  if (category) {
    const categoryExists = await Category.exists({ _id: category });
    if (!categoryExists) throw new AppError("VALIDATION_ERROR", "Category not found");
    product.set("category", category);
  }

  if (name !== undefined) product.name = name;
  product.set(rest);

  await product.save();
  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  const product = await Product.findById(id);
  if (!product) throw new AppError("NOT_FOUND", "Product not found");
  await product.deleteOne();
}
