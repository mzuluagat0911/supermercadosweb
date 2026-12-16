"use client";

import { useEffect, useState } from "react";

const FIELD =
  "mt-1.5 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none ring-ahorro/30 focus:ring-2";

export function AboutManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [description, setDescription] = useState("");
  const [vision, setVision] = useState("");
  const [mission, setMission] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetch("/api/admin/about")
      .then((response) => response.json())
      .then((data) => {
        setDescription(data?.description ?? "");
        setVision(data?.vision ?? "");
        setMission(data?.mission ?? "");
        setLoading(false);
      });
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const formData = new FormData();
    formData.set("description", description);
    formData.set("vision", vision);
    formData.set("mission", mission);
    if (imageFile) formData.set("image", imageFile);

    const response = await fetch("/api/admin/about", { method: "PUT", body: formData });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar.");
      return;
    }

    setImageFile(null);
    setMessage("Quiénes somos quedó publicado.");
  }

  if (loading) return <p className="text-sm text-muted">Cargando contenido...</p>;

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div>
        <h2 className="font-display text-2xl font-semibold">Quiénes somos</h2>
        <p className="mt-1 text-sm text-muted">Textos de la página institucional y la foto principal.</p>
      </div>
      <label className="block text-sm font-medium">
        Descripción
        <textarea required rows={4} value={description} onChange={(event) => setDescription(event.target.value)} className={FIELD} />
      </label>
      <label className="block text-sm font-medium">
        Visión
        <textarea required rows={4} value={vision} onChange={(event) => setVision(event.target.value)} className={FIELD} />
      </label>
      <label className="block text-sm font-medium">
        Misión
        <textarea required rows={4} value={mission} onChange={(event) => setMission(event.target.value)} className={FIELD} />
      </label>
      <label className="block text-sm font-medium">
        Foto
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}
      <button type="submit" disabled={saving} className="rounded-xl bg-ahorro px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
        {saving ? "Guardando..." : "Publicar"}
      </button>
    </form>
  );
}
