import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { DURATION, EASE_PREMIUM } from "@/lib/motion";
import { Reveal } from "@/components/motion/Reveal";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useProduct, useRelatedProducts } from "../hooks/useCatalog";
import { ProductCard } from "../components/ProductCard";
import { ProductReviews } from "../components/ProductReviews";
import type { Product } from "../types";

function resolveSelection(product: Product, selected: Record<string, string>) {
  if (product.variants.length > 0) {
    const entries = Object.entries(selected);
    const variant = product.variants.find((v) => {
      const variantEntries = Object.entries(v.optionValues);
      if (variantEntries.length !== entries.length) return false;
      return variantEntries.every(([key, value]) => selected[key] === value);
    });
    return { price: variant?.price ?? product.price, stock: variant?.stock ?? 0, ready: Boolean(variant) };
  }

  let price = product.price;
  for (const group of product.optionGroups) {
    const label = selected[group.name];
    if (!label) continue;
    const value = group.values.find((v) => v.label === label);
    if (value) price += value.priceModifier;
  }
  const ready = product.optionGroups.every((g) => Boolean(selected[g.name]));
  return { price, stock: product.trackInventory ? product.stock : Number.POSITIVE_INFINITY, ready };
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading } = useProduct(slug);
  const { data: related } = useRelatedProducts(slug);
  const addItem = useCartStore((s) => s.addItem);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useDocumentTitle(product?.name ?? "Shop");

  const variantAxes = useMemo(() => {
    const axes = new Map<string, Set<string>>();
    product?.variants.forEach((v) => {
      Object.entries(v.optionValues).forEach(([key, value]) => {
        if (!axes.has(key)) axes.set(key, new Set());
        axes.get(key)?.add(value);
      });
    });
    return Array.from(axes.entries()).map(([key, values]) => [key, Array.from(values)] as const);
  }, [product]);

  if (isLoading) {
    return <main className="container py-section-y-mobile text-body text-ink-muted">Loading…</main>;
  }

  if (!product) {
    return <main className="container py-section-y-mobile text-body text-ink-muted">Product not found.</main>;
  }

  const { price, stock, ready } = resolveSelection(product, selected);
  const inStock = stock > 0;
  const image = product.images[0];
  const canAdd = product.isActive && inStock && ready;

  function handleAddToCart() {
    if (!product) return;
    addItem({
      productId: product._id,
      quantity,
      selectedOptions: selected,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url ?? "",
      unitPrice: price,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <div className="grid gap-12 lg:grid-cols-2">
        <Reveal className="aspect-[4/5] overflow-hidden rounded-lg bg-surface">
          {image ? (
            <img src={image.url} alt={image.alt || product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-body-sm text-ink-faint">No image</div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          <p className="font-mono text-label uppercase text-ink-muted">{product.productType.replace("_", " ")}</p>
          <h1 className="mt-2 font-display text-display-2 text-ink">{product.name}</h1>
          <p className="mt-4 font-mono text-heading-2 text-gold">
            <AnimatePresence mode="wait">
              <motion.span
                key={price}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DURATION.fast, ease: EASE_PREMIUM }}
                style={{ display: "inline-block" }}
              >
                {formatMoney(price, product.currency)}
              </motion.span>
            </AnimatePresence>
          </p>
          <p className="mt-6 max-w-prose text-body text-ink-muted">{product.shortDescription}</p>

          {variantAxes.map(([axis, values]) => (
            <div key={axis} className="mt-6">
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor={`axis-${axis}`}>
                {axis}
              </label>
              <select
                id={`axis-${axis}`}
                value={selected[axis] ?? ""}
                onChange={(e) => setSelected((prev) => ({ ...prev, [axis]: e.target.value }))}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              >
                <option value="">Choose {axis}</option>
                {values.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {product.optionGroups.map((group) => (
            <div key={group.name} className="mt-6">
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor={`group-${group.name}`}>
                {group.name}
              </label>
              <select
                id={`group-${group.name}`}
                value={selected[group.name] ?? ""}
                onChange={(e) => setSelected((prev) => ({ ...prev, [group.name]: e.target.value }))}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              >
                <option value="">Choose {group.name}</option>
                {group.values.map((value) => (
                  <option key={value.label} value={value.label}>
                    {value.label}
                    {value.priceModifier ? ` (+${formatMoney(value.priceModifier, product.currency)})` : ""}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <div className="mt-8 flex items-center gap-4">
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded border border-border-strong bg-canvas px-3 py-3 text-center text-body text-ink"
            />
            <Button variant="gold" size="full" disabled={!canAdd} onClick={handleAddToCart}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={!product.isActive || !inStock ? "out-of-stock" : added ? "added" : "add"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.fast }}
                >
                  {!product.isActive || !inStock ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>

          {product.artistNotes && (
            <p className="mt-8 max-w-prose font-editorial text-editorial italic text-ink-muted">{product.artistNotes}</p>
          )}
        </Reveal>
      </div>

      {related && related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-heading-1 text-ink">You may also like</h2>
          <RevealGroup className="mt-8 grid grid-cols-2 gap-card-gap sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </RevealGroup>
        </section>
      )}

      <ProductReviews slug={product.slug} ratingsAverage={product.ratingsAverage} ratingsCount={product.ratingsCount} />
    </main>
  );
}
