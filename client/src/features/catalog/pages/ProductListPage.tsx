import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { useCategories, useCollections, useProducts } from "../hooks/useCatalog";
import { ProductCard } from "../components/ProductCard";

const SORT_OPTIONS = [
  { value: "-createdAt", label: "Newest" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
];

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? "1");
  const category = searchParams.get("category") ?? undefined;
  const collection = searchParams.get("collection") ?? undefined;
  const sort = searchParams.get("sort") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const [searchInput, setSearchInput] = useState(q ?? "");

  useDocumentTitle("Shop the Gallery");

  const { data: categories } = useCategories();
  const { data: collections } = useCollections();
  const { data, isLoading, isError } = useProducts({ page, limit: 12, category, collection, sort, q });

  function updateParam(key: string, value: string | undefined) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    updateParam("q", searchInput.trim() || undefined);
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <Reveal>
        <h1 className="font-display text-display-2 text-ink">Shop the Gallery</h1>
      </Reveal>

      <Reveal delay={0.08} className="mt-8 flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[200px]">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="w-full rounded border border-border-strong bg-canvas px-4 py-2 font-sans text-body-sm text-ink outline-none focus:border-gold"
          />
        </form>

        <select
          value={category ?? ""}
          onChange={(e) => updateParam("category", e.target.value || undefined)}
          className="rounded border border-border-strong bg-canvas px-4 py-2 font-mono text-body-sm text-ink"
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={collection ?? ""}
          onChange={(e) => updateParam("collection", e.target.value || undefined)}
          className="rounded border border-border-strong bg-canvas px-4 py-2 font-mono text-body-sm text-ink"
        >
          <option value="">All collections</option>
          {collections?.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={sort ?? "-createdAt"}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="rounded border border-border-strong bg-canvas px-4 py-2 font-mono text-body-sm text-ink"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Reveal>

      {isLoading && <p className="mt-12 text-body text-ink-muted">Loading…</p>}
      {isError && <p className="mt-12 text-body text-danger">Couldn&apos;t load products. Please try again.</p>}
      {data && data.items.length === 0 && <p className="mt-12 text-body text-ink-muted">No products match these filters.</p>}

      {data && data.items.length > 0 && (
        <>
          <RevealGroup className="mt-10 grid grid-cols-2 gap-card-gap sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </RevealGroup>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => updateParam("page", String(page - 1))}>
                Previous
              </Button>
              <span className="text-body-sm text-ink-muted">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateParam("page", String(page + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
