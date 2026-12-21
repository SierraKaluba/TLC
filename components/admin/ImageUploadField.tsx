"use client";

import { useState } from "react";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import FeedbackMessage from "@/components/feedback-message";

type ImageUploadFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function ImageUploadField({ value, onChange }: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Choisissez un fichier image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("L’image doit peser moins de 5 Mo.");
      return;
    }

    const body = new FormData();
    body.set("file", file);
    setUploading(true);
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await response.json().catch(() => null);
      if (!response.ok || typeof result?.url !== "string") {
        throw new Error(result?.error || "Envoi de l’image impossible.");
      }
      onChange(result.url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Envoi de l’image impossible.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="mt-1.5 space-y-3">
    {value && <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
      <img src={value} alt="Aperçu de l’image sélectionnée" className="h-16 w-20 rounded-lg border border-slate-200 bg-white object-cover" />
      <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-700">Image sélectionnée</p><p className="mt-1 truncate text-xs text-slate-500">{value.split("/").pop()}</p></div>
      <button type="button" onClick={() => { onChange(""); setError(""); }} className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50" aria-label="Retirer l’image"><Trash2 size={15} />Retirer</button>
    </div>}
    <label className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/50 bg-amber-50/60 px-3 py-3 text-sm font-semibold text-slate-800 transition hover:border-amber-600 hover:bg-amber-50 ${uploading ? "cursor-wait opacity-70" : ""}`}>
      {uploading ? <LoaderCircle size={17} className="animate-spin" /> : <ImagePlus size={17} className="text-amber-700" />}
      {uploading ? "Envoi de l’image…" : value ? "Choisir une autre image" : "Choisir une image sur cet appareil"}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={uploading} className="sr-only" onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} />
    </label>
    <p className="text-xs leading-5 text-slate-500">JPEG, PNG, WebP, AVIF ou GIF · 5 Mo maximum. L’image sera stockée dans Supabase Storage.</p>
    {error && <FeedbackMessage kind="error" message={error} />}
  </div>;
}
