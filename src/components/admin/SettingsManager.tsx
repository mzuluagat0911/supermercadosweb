"use client";

import { useEffect, useState } from "react";

const FIELD =
  "mt-1.5 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none ring-ahorro/30 focus:ring-2";

export function SettingsManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    contactEmail: "",
    instagramUrl: "",
    facebookUrl: "",
    separataTitle: "",
    separataDescription: "",
    hrWhatsapp: "",
    hrEmail: "",
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((response) => response.json())
      .then((data) => {
        setForm({
          contactEmail: data?.contactEmail ?? "",
          instagramUrl: data?.instagramUrl ?? "",
          facebookUrl: data?.facebookUrl ?? "",
          separataTitle: data?.separataTitle ?? "",
          separataDescription: data?.separataDescription ?? "",
          hrWhatsapp: data?.hrWhatsapp ?? "",
          hrEmail: data?.hrEmail ?? "",
        });
        setLoading(false);
      });
  }, []);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar.");
      return;
    }
    setMessage("Los cambios ya están en el sitio.");
  }

  async function handlePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");
    const response = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, nextPassword }),
    });
    const data = await response.json();
    if (!response.ok) {
      setPasswordError(data.error ?? "No se pudo cambiar.");
      return;
    }
    setCurrentPassword("");
    setNextPassword("");
    setPasswordMessage("Contraseña actualizada.");
  }

  if (loading) return <p className="text-sm text-muted">Cargando configuración...</p>;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-display text-2xl font-semibold">Sitio y separata</h2>
          <p className="mt-1 text-sm text-muted">Correo, redes y el título del carrusel de ofertas.</p>
        </div>
        <label className="block text-sm font-medium">
          Correo de contacto
          <input required type="email" value={form.contactEmail} onChange={(event) => update("contactEmail", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Instagram
          <input value={form.instagramUrl} onChange={(event) => update("instagramUrl", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Facebook
          <input value={form.facebookUrl} onChange={(event) => update("facebookUrl", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Título de la separata
          <input required value={form.separataTitle} onChange={(event) => update("separataTitle", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Descripción de la separata
          <textarea required rows={3} value={form.separataDescription} onChange={(event) => update("separataDescription", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          WhatsApp de empleo
          <input required value={form.hrWhatsapp} onChange={(event) => update("hrWhatsapp", event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Correo de hojas de vida
          <input required type="email" value={form.hrEmail} onChange={(event) => update("hrEmail", event.target.value)} className={FIELD} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}
        <button type="submit" disabled={saving} className="rounded-xl bg-ahorro px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? "Guardando..." : "Publicar"}
        </button>
      </form>

      <form onSubmit={handlePassword} className="h-fit space-y-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-display text-2xl font-semibold">Contraseña del panel</h2>
          <p className="mt-1 text-sm text-muted">Cámbiala antes de entregar el acceso.</p>
        </div>
        <label className="block text-sm font-medium">
          Contraseña actual
          <input required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm font-medium">
          Nueva contraseña
          <input required minLength={8} type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} className={FIELD} />
        </label>
        {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
        {passwordMessage && <p className="text-sm text-green-700">{passwordMessage}</p>}
        <button type="submit" className="rounded-xl bg-[#1b1310] px-5 py-2.5 text-sm font-semibold text-white">
          Cambiar contraseña
        </button>
      </form>
    </div>
  );
}
