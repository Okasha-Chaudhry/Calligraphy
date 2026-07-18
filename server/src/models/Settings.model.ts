import { Schema, model, type InferSchemaType } from "mongoose";

const heroSlideSchema = new Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    ctaText: { type: String },
    ctaLink: { type: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const homepageSectionSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["hero", "featuredCollections", "latestArtwork", "aboutTeaser", "testimonials", "instagramFeed", "newsletter"],
      required: true,
    },
    isVisible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    config: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const shippingRuleSchema = new Schema(
  {
    region: { type: String, required: true },
    flatFee: { type: Number, required: true, min: 0 },
    freeShippingThreshold: { type: Number, min: 0 },
  },
  { _id: false }
);

const settingsSchema = new Schema(
  {
    siteName: { type: String, required: true, default: "Atelier Noir" },
    siteTagline: { type: String, default: "Handmade calligraphy art" },
    logo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    favicon: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    heroSlides: { type: [heroSlideSchema], default: [] },
    homepageSections: { type: [homepageSectionSchema], default: [] },
    contact: {
      email: { type: String, default: "" },
      phone: { type: String },
      whatsapp: { type: String },
      address: { type: String },
      mapEmbedUrl: { type: String },
    },
    social: {
      instagram: { type: String },
      pinterest: { type: String },
      facebook: { type: String },
      twitter: { type: String },
    },
    seoDefaults: {
      metaTitle: { type: String, default: "Atelier Noir — Handmade Calligraphy Art" },
      metaDescription: { type: String, default: "" },
      ogImage: { type: String },
    },
    shippingRules: { type: [shippingRuleSchema], default: [] },
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    currency: { type: String, default: "USD" },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type SettingsAttrs = InferSchemaType<typeof settingsSchema>;
export const Settings = model("Settings", settingsSchema);
