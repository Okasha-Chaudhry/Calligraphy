import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { getApiError } from "@/lib/api/client";
import { useCategories, useProducts } from "@/features/catalog/hooks/useCatalog";
import { createProduct, deleteProduct, updateProduct, uploadProductImage } from "../api/admin.api";
import type { Product, ProductImage } from "@/features/catalog/types";

const PRODUCT_TYPES = [
  { value: "original", label: "Original" },
  { value: "made_to_order", label: "Made to order" },
  { value: "print", label: "Print" },
] as const;

const emptyForm = {
  name: "",
  sku: "",
  shortDescription: "",
  description: "",
  category: "",
  productType: "original" as (typeof PRODUCT_TYPES)[number]["value"],
  price: "",
  stock: "1",
  isActive: true,
  isFeatured: false,
};

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const { data: categories } = useCategories();
  const { data: products, isLoading: productsLoading } = useProducts({ page: 1, limit: 50, sort: "-createdAt" });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function updateField<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startEdit(product: Product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      sku: product.sku,
      shortDescription: product.shortDescription,
      description: product.description,
      category: product.category,
      productType: product.productType,
      price: String(product.price / 100),
      stock: String(product.stock),
      isActive: product.isActive,
      isFeatured: product.isFeatured,
    });
    setFiles([]);
    setError(null);
    setSuccess(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setFiles([]);
    setError(null);
    setSuccess(null);
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This can't be undone.`)) return;
    setDeletingId(product._id);
    setError(null);
    try {
      await deleteProduct(product._id);
      if (editingId === product._id) cancelEdit();
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      setError(getApiError(err)?.message ?? "Couldn't delete this product.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.category) {
      setError("Please choose a category.");
      return;
    }
    const priceRs = Number(form.price);
    if (!priceRs || priceRs <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    setSubmitting(true);
    try {
      let images: ProductImage[] | undefined;
      if (files.length > 0) {
        images = [];
        for (const file of files) {
          images.push(await uploadProductImage(file));
        }
      }

      const payload = {
        name: form.name,
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description || form.shortDescription,
        category: form.category,
        productType: form.productType,
        price: Math.round(priceRs * 100), // stored in minor units (paisa), matches existing price convention
        currency: "PKR",
        stock: Number(form.stock) || 0,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        ...(images ? { images } : {}),
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        const updatedName = form.name;
        setEditingId(null);
        setForm(emptyForm);
        setFiles([]);
        setSuccess(`"${updatedName}" updated.`);
      } else {
        await createProduct({ ...payload, images: images ?? [] });
        setSuccess(`"${form.name}" added.`);
        setForm(emptyForm);
        setFiles([]);
      }
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      setError(getApiError(err)?.message ?? "Something went wrong saving this product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <h1 className="font-display text-display-2 text-ink">Admin — Products</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-heading-2 text-ink">{editingId ? "Edit product" : "Add a product"}</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="sku">
                SKU
              </label>
              <input
                id="sku"
                required
                value={form.sku}
                onChange={(e) => updateField("sku", e.target.value)}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="shortDescription">
                Short description
              </label>
              <input
                id="shortDescription"
                required
                maxLength={300}
                value={form.shortDescription}
                onChange={(e) => updateField("shortDescription", e.target.value)}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="description">
                Full description (optional — falls back to short description)
              </label>
              <textarea
                id="description"
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="category">
                  Category
                </label>
                <select
                  id="category"
                  required
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body-sm text-ink"
                >
                  <option value="">Choose a category</option>
                  {categories?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="productType">
                  Type
                </label>
                <select
                  id="productType"
                  value={form.productType}
                  onChange={(e) => updateField("productType", e.target.value as typeof form.productType)}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body-sm text-ink"
                >
                  {PRODUCT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="price">
                  Price (Rs.)
                </label>
                <input
                  id="price"
                  type="number"
                  min={1}
                  step="1"
                  required
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="4000"
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="stock">
                  Stock
                </label>
                <input
                  id="stock"
                  type="number"
                  min={0}
                  step="1"
                  value={form.stock}
                  onChange={(e) => updateField("stock", e.target.value)}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="images">
                {editingId ? "Replace photos (optional — leave empty to keep existing)" : "Photos"}
              </label>
              <input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body-sm text-ink"
              />
              {files.length > 0 && (
                <p className="mt-1 text-body-sm text-ink-muted">{files.length} file(s) selected</p>
              )}
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-body-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => updateField("isActive", e.target.checked)}
                  className="h-4 w-4 rounded border-border-strong"
                />
                Visible in shop
              </label>
              <label className="flex items-center gap-2 text-body-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                  className="h-4 w-4 rounded border-border-strong"
                />
                Featured on homepage
              </label>
            </div>

            {error && <p className="text-body-sm text-danger">{error}</p>}
            {success && <p className="text-body-sm text-success">{success}</p>}

            <div className="flex gap-4">
              <Button type="submit" variant="gold" size="full" disabled={submitting}>
                {submitting ? "Saving…" : editingId ? "Save changes" : "Add product"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>

        <section>
          <h2 className="font-display text-heading-2 text-ink">Existing products</h2>
          {productsLoading && <p className="mt-4 text-body-sm text-ink-muted">Loading…</p>}
          <div className="mt-4 space-y-3">
            {products?.items.map((p) => (
              <div key={p._id} className="flex items-center gap-4 rounded border border-border p-3">
                <div className="h-16 w-14 flex-shrink-0 overflow-hidden rounded bg-surface">
                  {p.images[0] ? (
                    <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <p className="text-body text-ink">{p.name}</p>
                  <p className="text-body-sm text-ink-muted">
                    {formatMoney(p.price, p.currency)} · stock {p.stock}
                    {!p.isActive && " · draft"}
                  </p>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => startEdit(p)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === p._id}
                    onClick={() => handleDelete(p)}
                  >
                    {deletingId === p._id ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              </div>
            ))}
            {products && products.items.length === 0 && (
              <p className="text-body-sm text-ink-muted">No products yet — add your first one.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
