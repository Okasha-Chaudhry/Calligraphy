import { asyncHandler } from "../../utils/asyncHandler.js";
import { requireParam } from "../../utils/params.js";
import {
  createCollection,
  deleteCollection,
  getCollectionBySlug,
  listCollectionProducts,
  listCollections,
  updateCollection,
} from "./collections.service.js";

export const getCollections = asyncHandler(async (_req, res) => {
  const collections = await listCollections();
  res.status(200).json({ success: true, data: { collections } });
});

export const getCollection = asyncHandler(async (req, res) => {
  const collection = await getCollectionBySlug(requireParam(req, "slug"));
  res.status(200).json({ success: true, data: { collection } });
});

export const getCollectionProducts = asyncHandler(async (req, res) => {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const { collection, items, total } = await listCollectionProducts(requireParam(req, "slug"), page, limit);
  res.status(200).json({ success: true, data: { collection, products: items }, meta: { page, limit, total } });
});

export const createCollectionHandler = asyncHandler(async (req, res) => {
  const collection = await createCollection(req.body);
  res.status(201).json({ success: true, data: { collection } });
});

export const updateCollectionHandler = asyncHandler(async (req, res) => {
  const collection = await updateCollection(requireParam(req, "id"), req.body);
  res.status(200).json({ success: true, data: { collection } });
});

export const deleteCollectionHandler = asyncHandler(async (req, res) => {
  await deleteCollection(requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});
