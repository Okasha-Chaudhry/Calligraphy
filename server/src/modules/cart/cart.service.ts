import type { HydratedDocument } from "mongoose";
import { Product, type ProductAttrs } from "../../models/Product.model.js";
import type { CartItemInput } from "./cart.validation.js";

export interface PricedCartItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  sku: string;
  selectedOptions: Record<string, string>;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  availableStock: number | null; // null = not inventory-tracked (unlimited)
  inStock: boolean;
  isActive: boolean;
}

export interface PricedCart {
  items: PricedCartItem[];
  subtotal: number;
  isValid: boolean;
}

type ProductDoc = HydratedDocument<ProductAttrs>;

function resolvePriceAndStock(product: ProductDoc, selectedOptions: Record<string, string>): { unitPrice: number; stock: number | null; matched: boolean } {
  if (product.variants.length > 0) {
    const entries = Object.entries(selectedOptions);
    const variant = product.variants.find((v) => {
      if (v.optionValues.size !== entries.length) return false;
      return entries.every(([key, value]) => v.optionValues.get(key) === value);
    });
    if (!variant) return { unitPrice: product.price, stock: 0, matched: false };
    return { unitPrice: variant.price, stock: variant.stock, matched: true };
  }

  let unitPrice = product.price;
  for (const group of product.optionGroups) {
    const selectedLabel = selectedOptions[group.name];
    if (!selectedLabel) continue;
    const value = group.values.find((v) => v.label === selectedLabel);
    if (value) unitPrice += value.priceModifier;
  }
  const stock = product.trackInventory ? product.stock : null;
  return { unitPrice, stock, matched: true };
}

/**
 * Re-prices and re-checks stock for a client-held cart against current product data —
 * the single source of truth reused by `/cart/validate`, coupon validation, and order
 * creation, so a cart is never trusted for pricing beyond this point.
 */
export async function priceCartItems(
  items: CartItemInput[]
): Promise<PricedCart & { productDocs: Map<string, ProductDoc> }> {
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
  const productDocs = new Map(products.map((p) => [p.id, p] as const));

  const pricedItems: PricedCartItem[] = items.map((item) => {
    const product = productDocs.get(item.productId);
    if (!product || !product.isActive) {
      return {
        productId: item.productId,
        name: "",
        slug: "",
        image: "",
        sku: "",
        selectedOptions: item.selectedOptions,
        unitPrice: 0,
        quantity: item.quantity,
        subtotal: 0,
        availableStock: null,
        inStock: false,
        isActive: false,
      };
    }

    const { unitPrice, stock, matched } = resolvePriceAndStock(product, item.selectedOptions);
    const inStock = matched && (stock === null || stock >= item.quantity);

    return {
      productId: item.productId,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url ?? "",
      sku: product.sku,
      selectedOptions: item.selectedOptions,
      unitPrice,
      quantity: item.quantity,
      subtotal: unitPrice * item.quantity,
      availableStock: stock,
      inStock,
      isActive: true,
    };
  });

  const isValid = pricedItems.every((i) => i.isActive && i.inStock);
  const subtotal = pricedItems.reduce((sum, i) => sum + i.subtotal, 0);

  return { items: pricedItems, subtotal, isValid, productDocs };
}
