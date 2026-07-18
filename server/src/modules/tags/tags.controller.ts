import { asyncHandler } from "../../utils/asyncHandler.js";
import { requireParam } from "../../utils/params.js";
import { createTag, deleteTag, listTags } from "./tags.service.js";

export const getTags = asyncHandler(async (_req, res) => {
  const tags = await listTags();
  res.status(200).json({ success: true, data: { tags } });
});

export const createTagHandler = asyncHandler(async (req, res) => {
  const tag = await createTag(req.body);
  res.status(201).json({ success: true, data: { tag } });
});

export const deleteTagHandler = asyncHandler(async (req, res) => {
  await deleteTag(requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});
