import { Schema, model, type InferSchemaType } from "mongoose";

const tagSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

tagSchema.index({ slug: 1 }, { unique: true });

export type TagAttrs = InferSchemaType<typeof tagSchema>;
export const Tag = model("Tag", tagSchema);
