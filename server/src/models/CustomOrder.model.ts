import { Schema, model, type InferSchemaType } from "mongoose";

const referenceImageSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, required: true } },
  { _id: false }
);

const quoteHistorySchema = new Schema(
  {
    price: { type: Number, required: true, min: 0 },
    note: { type: String },
    quotedAt: { type: Date, default: () => new Date() },
    quotedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { _id: false }
);

const customOrderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    contactName: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, trim: true },
    referenceImages: { type: [referenceImageSchema], default: [] },
    instructions: { type: String, required: true, trim: true, maxlength: 3000 },
    colorPreferences: { type: [String], default: [] },
    size: {
      width: Number,
      height: Number,
      unit: { type: String, enum: ["cm", "in"] },
    },
    material: { type: String, trim: true },
    deadline: { type: Date },
    budgetRange: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
    },
    priceEstimate: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ["submitted", "reviewing", "quoted", "accepted", "rejected", "in_progress", "completed", "converted_to_order"],
      default: "submitted",
    },
    adminNotes: { type: String },
    linkedOrder: { type: Schema.Types.ObjectId, ref: "Order" },
    quoteHistory: { type: [quoteHistorySchema], default: [] },
  },
  { timestamps: true }
);

customOrderSchema.index({ user: 1 });
customOrderSchema.index({ status: 1 });

export type CustomOrderAttrs = InferSchemaType<typeof customOrderSchema>;
export const CustomOrder = model("CustomOrder", customOrderSchema);
