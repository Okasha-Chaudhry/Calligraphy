import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { getApiError } from "@/lib/api/client";
import { createAddress, deleteAddress, fetchAddresses, updateAddress, type Address } from "../api/account.api";

const emptyForm = {
  label: "",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  isDefault: false,
};

export default function AccountAddressesPage() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    try {
      setAddresses(await fetchAddresses());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  function updateField<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError(null);
  }

  function startEdit(address: Address) {
    setEditingId(address._id);
    setForm({
      label: address.label ?? "",
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setShowForm(true);
    setError(null);
  }

  async function handleDelete(address: Address) {
    if (!window.confirm("Delete this address?")) return;
    setDeletingId(address._id);
    try {
      await deleteAddress(address._id);
      await reload();
    } catch (err) {
      setError(getApiError(err)?.message ?? "Couldn't delete this address.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = { ...form, country: form.country.toUpperCase() };
      if (editingId) {
        await updateAddress(editingId, payload);
      } else {
        await createAddress(payload);
      }
      setShowForm(false);
      await reload();
    } catch (err) {
      setError(getApiError(err)?.message ?? "Couldn't save this address.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-heading-2 text-ink">Saved addresses</h2>
        {!showForm && (
          <Button variant="outline" size="sm" onClick={startAdd}>
            Add address
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 max-w-lg space-y-6 rounded-lg bg-surface p-6">
          <FloatingInput label="Label (e.g. Home)" value={form.label} onChange={(e) => updateField("label", e.target.value)} />
          <FloatingInput label="Full name" required value={form.fullName} onChange={(e) => updateField("fullName", e.target.value)} />
          <FloatingInput label="Phone" required value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
          <FloatingInput label="Address line 1" required value={form.line1} onChange={(e) => updateField("line1", e.target.value)} />
          <FloatingInput label="Address line 2" value={form.line2} onChange={(e) => updateField("line2", e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <FloatingInput label="City" required value={form.city} onChange={(e) => updateField("city", e.target.value)} />
            <FloatingInput label="State/Province" required value={form.state} onChange={(e) => updateField("state", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FloatingInput label="Postal code" required value={form.postalCode} onChange={(e) => updateField("postalCode", e.target.value)} />
            <FloatingInput label="Country (2-letter)" required maxLength={2} value={form.country} onChange={(e) => updateField("country", e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-body-sm text-ink-muted">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => updateField("isDefault", e.target.checked)}
              className="h-4 w-4 rounded border-border-strong"
            />
            Set as default
          </label>

          {error && <p className="text-body-sm text-danger">{error}</p>}

          <div className="flex gap-4">
            <Button type="submit" variant="gold" disabled={submitting}>
              {submitting ? "Saving…" : editingId ? "Save changes" : "Add address"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {!showForm && (
        <div className="mt-6 space-y-4">
          {loading && <p className="text-body-sm text-ink-muted">Loading…</p>}
          {error && <p className="text-body-sm text-danger">{error}</p>}
          {addresses?.map((a) => (
            <div key={a._id} className="rounded-lg border border-border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-body text-ink">
                    {a.label ? `${a.label} — ` : ""}
                    {a.fullName}
                    {a.isDefault && <span className="ml-2 text-body-sm text-gold">(default)</span>}
                  </p>
                  <p className="mt-1 text-body-sm text-ink-muted">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
                  </p>
                  <p className="text-body-sm text-ink-muted">{a.phone}</p>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => startEdit(a)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === a._id}
                    onClick={() => handleDelete(a)}
                  >
                    {deletingId === a._id ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {addresses && addresses.length === 0 && (
            <p className="text-body-sm text-ink-muted">No saved addresses yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
