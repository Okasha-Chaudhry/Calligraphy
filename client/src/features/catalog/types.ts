export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
  width: number;
  height: number;
}

export interface OptionValue {
  label: string;
  priceModifier: number;
}

export interface OptionGroup {
  name: string;
  values: OptionValue[];
}

export interface ProductVariant {
  sku: string;
  optionValues: Record<string, string>;
  price: number;
  stock: number;
  images?: string[];
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  images: ProductImage[];
  category: string;
  collections: string[];
  tags: string[];
  productType: "original" | "made_to_order" | "print";
  price: number;
  compareAtPrice?: number;
  currency: string;
  trackInventory: boolean;
  stock: number;
  optionGroups: OptionGroup[];
  variants: ProductVariant[];
  isCustomizable: boolean;
  artistNotes?: string;
  ratingsAverage: number;
  ratingsCount: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: { url: string; publicId: string };
  parent?: string | null;
  order: number;
  isActive: boolean;
}

export interface Collection {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  coverImage: { url: string; publicId: string };
  isFeatured: boolean;
  isActive: boolean;
  order: number;
}
