export interface CartLineItem {
  productId: string;
  quantity: number;
  selectedOptions: Record<string, string>;
  // Denormalized snapshot for display only — always re-priced against the server via
  // POST /cart/validate before checkout, never trusted on its own (see cart.service.ts
  // on the backend: "a cart is never trusted for pricing beyond this point").
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
}

export function cartLineKey(item: Pick<CartLineItem, "productId" | "selectedOptions">): string {
  const optionsKey = Object.entries(item.selectedOptions)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  return `${item.productId}::${optionsKey}`;
}
