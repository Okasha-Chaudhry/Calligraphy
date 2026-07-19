import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { uploadProductImage } from "./uploads.controller.js";

// In-memory buffer only — matches uploadImageBuffer's expectation, no temp files on disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    // Reject (not throw) on a non-image mimetype — multer would otherwise pass a raw
    // Error to the generic 500 handler; silently skipping the file lets uploadProductImage's
    // existing "No image file provided" check produce a clean 400 either way.
    cb(null, file.mimetype.startsWith("image/"));
  },
});

export const uploadsRouter = Router();

uploadsRouter.post(
  "/products",
  requireAuth,
  requireRole("admin", "superadmin"),
  upload.single("image"),
  uploadProductImage
);
