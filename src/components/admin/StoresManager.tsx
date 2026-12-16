"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Store } from "@/generated/prisma/client";

const FIELD =
  "w-full rounded-xl border border-border px-4 py-3 text-sm outline-none ring-ahorro/30 focus:ring-2";

const EMPTY = {
  brand: "EL_AHORRO",
  name: "",
  address: "",
  phone: "",
  whatsapp: "",
  mapsUrl: "",
  latitude: "5.06889",
  longitude: "-75.51738",
  sortOrder: 0,
  active: true,
};

export function StoresManager() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState<File | null>(null);

  async function loadStores() {
    const response = await fetch("/api/admin/stores");
    setStores(await response.json());
    setLoading(false);
  }

  useEffect(() => {
    loadStores();
  }, []);

  function resetForm() {
    setForm(EMPTY);
    setImageFile(null);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function startEdit(store: Store) {
    setEditingId(store.id);
    setForm({
      brand: store.brand,
      name: store.name,
      address: store.address,
      phone: store.phone,
      whatsapp: store.whatsapp,
      mapsUrl: store.mapsUrl ?? "",
      latitude: String(store.latitude),
      longitude: String(store.longitude),
      sortOrder: store.sortOrder,
      active: store.active,
    });
    setImageFile(null);
    setShowForm(true);
    setError("");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, String(value)));
    if (imageFile) formData.append("image", imageFile);

    const response = await fetch(editingId ? `/api/admin/stores/${editingId}` : "/api/admin/stores", {
      method: editingId ? "PUT" : "POST",
      body: formData,
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar.");
      return;
    }

    await loadStores();
    resetForm();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta sede?")) return;
    const response = await fetch(`/api/admin/stores/${id}`, { method: "DELETE" });
    if (response.ok) await loadStores();
  }

  if (loading) return <p className="text-sm text-muted">Cargando sedes...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">Sedes</h2>
          <p className="mt-1 text-sm text-muted">
            Dirección, teléfono, WhatsApp, mapa y foto de cada punto de venta.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-ahorro px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Nueva sede
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">{editingId ? "Editar sede" : "Nueva sede"}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">
              Marca
              <select
                value={form.brand}
                onChange={(event) => setForm({ ...form, brand: event.target.value })}
                className={`${FIELD} mt-1.5`}
              >
                <option value="EL_AHORRO">El Ahorro</option>
                <option value="DEL_CENTRO">Del Centro</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Nombre
              <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium md:col-span-2">
              Dirección
              <input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              Teléfono
              <input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              WhatsApp (con indicativo, sin +)
              <input required value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} placeholder="573001112233" className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium md:col-span-2">
              Link de Google Maps
              <input value={form.mapsUrl} onChange={(event) => setForm({ ...form, mapsUrl: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              Latitud
              <input value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              Longitud
              <input value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              Orden
              <input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} className={`${FIELD} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium">
              Foto {editingId ? "(opcional)" : ""}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" />
            </label>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            Visible en el sitio
          </label>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="rounded-xl bg-ahorro px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Guardando..." : "Guardar"}
            </button>
            <button type="button" onClick={resetForm} className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium">
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {stores.map((store) => (
          <article key={store.id} className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <div className="relative h-40 bg-gray-100">
              {store.imageUrl && (
                <Image src={store.imageUrl} alt={store.name} fill className="object-cover" />
              )}
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {store.brand === "EL_AHORRO" ? "El Ahorro" : "Del Centro"}
                  {store.active ? "" : " · Oculta"}
                </p>
                <h3 className="mt-1 font-semibold">{store.name}</h3>
                <p className="mt-1 text-sm text-muted">{store.address}</p>
                <p className="mt-1 text-sm text-muted">{store.phone}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(store)} className="rounded-xl border border-border p-2.5 hover:bg-gray-50" aria-label="Editar">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => handleDelete(store.id)} className="rounded-xl border border-border p-2.5 text-red-600 hover:bg-red-50" aria-label="Eliminar">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
