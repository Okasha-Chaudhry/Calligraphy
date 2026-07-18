import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

let configured = false;

function ensureConfigured(): void {
  if (configured) return;
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new AppError("INTERNAL_ERROR", "Cloudinary is not configured — set CLOUDINARY_* env vars.");
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/**
 * Streams an in-memory buffer (from multer's memoryStorage — no temp files on disk)
 * straight to Cloudinary. Deliberately not using multer-storage-cloudinary: that
 * package's latest release still peer-depends on cloudinary@^1, which conflicts with
 * the cloudinary@2 SDK this project uses.
 */
export function uploadImageBuffer(buffer: Buffer, folder: string): Promise<UploadedImage> {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: `atelier-noir/${folder}`, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          reject(new AppError("INTERNAL_ERROR", `Image upload failed: ${error?.message ?? "unknown error"}`));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );
    uploadStream.end(buffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId);
}
