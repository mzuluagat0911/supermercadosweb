"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import type { HrArea } from "@/generated/prisma/client";

export function AreasManager() {
  const [areas, setAreas] = useState<HrArea[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function loadAreas() {
    const response = await fetch("/api/admin/areas");
    setAreas(await response.json());
  }

  useEffect(() => {
    loadAreas();
  }, []);

  async function addArea(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/areas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, sortOrder: areas.length + 1, active: true }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "No se pudo agregar.");
      return;
    }
    setName("");
    await loadAreas();
  }

  async function toggle(area: HrArea) {
    await fetch(`/api/admin/areas/${area.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: area.name, sortOrder: area.sortOrder, active: !area.active }),
    });
    await loadAreas();
  }

  async function remove(id: string) {
    if (!confirm("¿Quitar esta área del formulario?")) return;
    await fetch(`/api/admin/areas/${id}`, { method: "DELETE" });
    await loadAreas();
  }

  return (
    <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="font-display text-2xl font-semibold">Áreas del formulario</h2>
      <p className="mt-1 text-sm text-muted">Estas opciones aparecen cuando alguien envía su hoja de vida.</p>
      <form onSubmit={addArea} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          placeholder="Nueva área"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none ring-ahorro/30 focus:ring-2"
        />
        <button type="submit" className="rounded-xl bg-ahorro px-5 py-3 text-sm font-semibold text-white">
          Agregar
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <ul className="mt-4 divide-y divide-border">
        {areas.map((area) => (
          <li key={area.id} className="flex items-center justify-between gap-3 py-3">
            <span className={area.active ? "font-medium" : "text-muted line-through"}>{area.name}</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => toggle(area)} className="rounded-full border border-border px-3 py-1 text-xs font-semibold">
                {area.active ? "Ocultar" : "Mostrar"}
              </button>
              <button type="button" onClick={() => remove(area.id)} className="rounded-xl p-2 text-red-600" aria-label="Eliminar">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
