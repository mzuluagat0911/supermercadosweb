"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { JobOpening } from "@/generated/prisma/client";

const FIELD =
  "mt-1.5 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none ring-ahorro/30 focus:ring-2";

const EMPTY = {
  title: "",
  brand: "",
  salary: "",
  details: "",
  whatsapp: "573163010885",
  email: "gestion.elahorro@gmail.com",
  sortOrder: 0,
  active: true,
};

export function JobsManager() {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState<File | null>(null);

  async function loadJobs() {
    const response = await fetch("/api/admin/jobs");
    setJobs(await response.json());
    setLoading(false);
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function resetForm() {
    setForm(EMPTY);
    setImageFile(null);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function startEdit(job: JobOpening) {
    setEditingId(job.id);
    setForm({
      title: job.title,
      brand: job.brand,
      salary: job.salary,
      details: job.details,
      whatsapp: job.whatsapp,
      email: job.email,
      sortOrder: job.sortOrder,
      active: job.active,
    });
    setImageFile(null);
    setShowForm(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, String(value)));
    if (imageFile) formData.append("image", imageFile);

    const response = await fetch(editingId ? `/api/admin/jobs/${editingId}` : "/api/admin/jobs", {
      method: editingId ? "PUT" : "POST",
      body: formData,
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar.");
      return;
    }
    await loadJobs();
    resetForm();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Quitar esta vacante del sitio?")) return;
    const response = await fetch(`/api/admin/jobs/${id}`, { method: "DELETE" });
    if (response.ok) await loadJobs();
  }

  if (loading) return <p className="text-sm text-muted">Cargando vacantes...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">Vacantes</h2>
          <p className="mt-1 text-sm text-muted">
            Publica o retira los afiches de empleo. Cada línea del detalle se muestra como un punto.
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
          Nueva vacante
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium">
              Cargo
              <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              Marca o sede
              <input required value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium md:col-span-2">
              Salario
              <input required value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium md:col-span-2">
              Detalles (uno por línea)
              <textarea rows={4} value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              WhatsApp
              <input required value={form.whatsapp} onChange={(event) => setForm({ ...form, whatsapp: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              Correo
              <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              Orden
              <input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} className={FIELD} />
            </label>
            <label className="block text-sm font-medium">
              Afiche {editingId ? "(opcional)" : ""}
              <input required={!editingId} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" />
            </label>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            Visible en Trabaja con nosotros
          </label>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="rounded-xl bg-ahorro px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Guardando..." : "Guardar"}
            </button>
            <button type="button" onClick={resetForm} className="rounded-xl border border-border px-5 py-2.5 text-sm">
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((job) => (
          <article key={job.id} className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <div className="relative aspect-[3/4] bg-gray-50">
              <Image src={job.imageUrl} alt={job.title} fill className="object-contain" />
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-muted">
                  {job.brand}
                  {job.active ? "" : " · Oculta"}
                </p>
                <h3 className="font-semibold">{job.title}</h3>
                <p className="mt-1 text-sm text-muted">{job.salary}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(job)} className="rounded-xl border border-border p-2.5" aria-label="Editar">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => handleDelete(job.id)} className="rounded-xl border border-border p-2.5 text-red-600" aria-label="Eliminar">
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
