import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import { uploadImageBuffer } from "../../lib/cloudinary.js";

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("VALIDATION_ERROR", "No image file provided (field name: image)");
  const image = await uploadImageBuffer(req.file.buffer, "products");
  res.status(201).json({ success: true, data: { image } });
});
