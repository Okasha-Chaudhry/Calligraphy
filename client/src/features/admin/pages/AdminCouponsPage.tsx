import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { getApiError } from "@/lib/api/client";
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  updateCoupon,
  type Coupon,
  type CreateCouponInput,
} from "../api/admin.api";

const emptyForm: CreateCouponInput = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: 0,
  minOrderValue: undefined,
  expiresAt: "",
  isActive: true,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CreateCouponInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    try {
      setCoupons(await fetchCoupons());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  function updateField<K extends keyof CreateCouponInput>(key: K, value: CreateCouponInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startEdit(coupon: Coupon) {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code,
      description: coupon.description ?? "",
      discountType: coupon.discountType,
      // Stored in paisa (minor units, matches order pricing) for "fixed" coupons — the
      // form works in whole rupees, so convert back for display.
      discountValue: coupon.discountType === "fixed" ? coupon.discountValue / 100 : coupon.discountValue,
      minOrderValue: coupon.minOrderValue ? coupon.minOrderValue / 100 : undefined,
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
      isActive: coupon.isActive,
    });
    setError(null);
    setSuccess(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setSuccess(null);
  }

  async function handleDelete(coupon: Coupon) {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    setDeletingId(coupon._id);
    try {
      await deleteCoupon(coupon._id);
      if (editingId === coupon._id) cancelEdit();
      await reload();
    } catch (err) {
      setError(getApiError(err)?.message ?? "Couldn't delete this coupon.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.code.trim()) {
      setError("Please enter a coupon code.");
      return;
    }
    if (!form.discountValue || form.discountValue <= 0) {
      setError("Please enter a discount value greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      // Coupon service compares discountValue/minOrderValue directly against the cart's
      // paisa-denominated subtotal for "fixed" coupons — the form takes whole rupees, so
      // convert here. Percentage discounts are a plain 0-100 number, no conversion.
      const payload: CreateCouponInput = {
        ...form,
        code: form.code.trim().toUpperCase(),
        expiresAt: form.expiresAt || undefined,
        discountValue: form.discountType === "fixed" ? Math.round(form.discountValue * 100) : form.discountValue,
        minOrderValue: form.minOrderValue ? Math.round(Number(form.minOrderValue) * 100) : undefined,
      };

      if (editingId) {
        await updateCoupon(editingId, payload);
        setEditingId(null);
        setForm(emptyForm);
        setSuccess(`"${payload.code}" updated.`);
      } else {
        await createCoupon(payload);
        setSuccess(`"${payload.code}" created.`);
        setForm(emptyForm);
      }
      await reload();
    } catch (err) {
      setError(getApiError(err)?.message ?? "Something went wrong saving this coupon.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <h1 className="font-display text-display-2 text-ink">Admin — Discounts</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-heading-2 text-ink">{editingId ? "Edit coupon" : "New coupon"}</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="code">
                Code
              </label>
              <input
                id="code"
                required
                value={form.code}
                onChange={(e) => updateField("code", e.target.value)}
                placeholder="EID2026"
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body uppercase text-ink"
              />
            </div>

            <div>
              <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="description">
                Description (optional)
              </label>
              <input
                id="description"
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="discountType">
                  Discount type
                </label>
                <select
                  id="discountType"
                  value={form.discountType}
                  onChange={(e) => updateField("discountType", e.target.value as CreateCouponInput["discountType"])}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body-sm text-ink"
                >
                  <option value="percentage">Percentage off</option>
                  <option value="fixed">Flat amount off (Rs.)</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="discountValue">
                  {form.discountType === "percentage" ? "Percent (e.g. 10 = 10%)" : "Amount (Rs.)"}
                </label>
                <input
                  id="discountValue"
                  type="number"
                  min={0}
                  required
                  value={form.discountValue || ""}
                  onChange={(e) => updateField("discountValue", Number(e.target.value))}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="minOrderValue">
                  Min order (Rs., optional)
                </label>
                <input
                  id="minOrderValue"
                  type="number"
                  min={0}
                  value={form.minOrderValue ?? ""}
                  onChange={(e) => updateField("minOrderValue", e.target.value ? Number(e.target.value) : undefined)}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="expiresAt">
                  Expires (optional)
                </label>
                <input
                  id="expiresAt"
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => updateField("expiresAt", e.target.value)}
                  className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-body-sm text-ink-muted">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => updateField("isActive", e.target.checked)}
                className="h-4 w-4 rounded border-border-strong"
              />
              Active
            </label>

            {error && <p className="text-body-sm text-danger">{error}</p>}
            {success && <p className="text-body-sm text-success">{success}</p>}

            <div className="flex gap-4">
              <Button type="submit" variant="gold" size="full" disabled={submitting}>
                {submitting ? "Saving…" : editingId ? "Save changes" : "Create coupon"}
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
          <h2 className="font-display text-heading-2 text-ink">Existing coupons</h2>
          {loading && <p className="mt-4 text-body-sm text-ink-muted">Loading…</p>}
          <div className="mt-4 space-y-3">
            {coupons?.map((c) => (
              <div key={c._id} className="flex items-center gap-4 rounded border border-border p-3">
                <div className="flex-1">
                  <p className="font-mono text-body text-ink">{c.code}</p>
                  <p className="text-body-sm text-ink-muted">
                    {c.discountType === "percentage" ? `${c.discountValue}% off` : `${formatMoney(c.discountValue)} off`}
                    {c.minOrderValue ? ` · min ${formatMoney(c.minOrderValue)}` : ""}
                    {!c.isActive && " · inactive"}
                  </p>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => startEdit(c)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === c._id}
                    onClick={() => handleDelete(c)}
                  >
                    {deletingId === c._id ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              </div>
            ))}
            {coupons && coupons.length === 0 && <p className="text-body-sm text-ink-muted">No coupons yet.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
