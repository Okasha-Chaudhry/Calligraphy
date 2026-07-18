import { useQuery } from "@tanstack/react-query";
import { validateCart } from "../api/cart.api";
import { useCartStore } from "../store/cartStore";

/**
 * Re-prices/re-checks-stock the local cart against the server on every meaningful
 * change — the local store's unitPrice is only ever a display estimate, this is the
 * authoritative source used to render totals and to gate "proceed to checkout".
 */
export function useValidatedCart() {
  const items = useCartStore((s) => s.items);
  const cacheKey = items.map((i) => `${i.productId}:${i.quantity}:${JSON.stringify(i.selectedOptions)}`).join(",");

  return useQuery({
    queryKey: ["cart-validate", cacheKey],
    queryFn: () =>
      validateCart(items.map(({ productId, quantity, selectedOptions }) => ({ productId, quantity, selectedOptions }))),
    enabled: items.length > 0,
  });
}
