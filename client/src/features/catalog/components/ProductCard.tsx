import { Link } from "react-router-dom";
import { formatMoney } from "@/lib/money";
import type { Product } from "../types";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block transition-[transform,box-shadow] duration-base ease-premium hover:-translate-y-1 hover:shadow-md"
    >
      <div className="aspect-[4/5] overflow-hidden rounded bg-surface shadow-xs">
        {image ? (
          <img
            src={image.url}
            alt={image.alt || product.name}
            className="h-full w-full object-cover transition-transform duration-slow ease-premium group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-body-sm text-ink-faint">No image</div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="inline-block border-b border-transparent font-display text-heading-3 text-ink transition-colors duration-fast ease-premium group-hover:border-gold-line">
          {product.name}
        </h3>
        <p className="mt-1 font-mono text-body-sm text-ink-muted">{formatMoney(product.price, product.currency)}</p>
      </div>
    </Link>
  );
}
