"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { PublicMember, MemberStatus } from "@/lib/membership";
import { memberInterests, memberProfiles } from "@/lib/membership";
import FeedbackMessage from "@/components/feedback-message";

type ManualMember = { id: string; name: string; profile?: string; note?: string; createdAt: string };
const HISTORICAL_MEMBER_COUNT = 80;
const statusLabels: Record<MemberStatus, string> = {
  pending: "En attente", approved: "Membre actif", rejected: "Refusée",
};
const interestLabels: Record<string, string> = Object.fromEntries(memberInterests.map((item) => [item.value, item.label]));
const profileLabels: Record<string, string> = Object.fromEntries(memberProfiles.map((item) => [item.value, item.label]));

export default function MembershipAdminPage() {
  const [applications, setApplications] = useState<PublicMember[]>([]);
  const [manualMembers, setManualMembers] = useState<ManualMember[]>([]);
  const [filter, setFilter] = useState<MemberStatus | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualProfile, setManualProfile] = useState("");
  const [manualNote, setManualNote] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [applicationsResponse, manualResponse] = await Promise.all([
        fetch("/api/admin/memberships", { cache: "no-store" }),
        fetch("/api/admin/manual-members", { cache: "no-store" }),
      ]);
      if (!applicationsResponse.ok || !manualResponse.ok) throw new Error("Impossible de charger les membres.");
      const [applicationsData, manualData] = await Promise.all([
        applicationsResponse.json() as Promise<PublicMember[]>,
        manualResponse.json() as Promise<ManualMember[]>,
      ]);
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);
      setManualMembers(Array.isArray(manualData) ? manualData : []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function review(id: string, status: MemberStatus) {
    setWorking(id);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/memberships", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) {
        const json = await response.json().catch(() => null);
        throw new Error(json?.error || "Décision non enregistrée.");
      }
      const result = await response.json().catch(() => null);
      setNotice(status === "approved"
        ? (result?.emailSent ? "Membre accepté ; l’e-mail de confirmation a été envoyé." : "Membre accepté, mais l’e-mail n’a pas pu être envoyé.")
        : status === "rejected"
          ? (result?.emailSent ? "Demande refusée ; un e-mail a été envoyé." : "Demande refusée, mais l’e-mail n’a pas pu être envoyé.")
          : "Demande remise en attente.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Action indisponible.");
    } finally {
      setWorking(null);
    }
  }

  async function addManualMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/manual-members", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: manualName, profile: manualProfile, note: manualNote }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "Impossible d’ajouter ce membre.");
      setManualName("");
      setManualProfile("");
      setManualNote("");
      setNotice("Membre ajouté à la liste officielle.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Action indisponible.");
    } finally {
      setAdding(false);
    }
  }

  const shown = applications.filter((item) => filter === "all" || item.status === filter);
  const count = (status: MemberStatus) => applications.filter((item) => item.status === status).length;
  const officialTotal = HISTORICAL_MEMBER_COUNT + count("approved") + manualMembers.length;

  return <div className="space-y-6">
    <header>
      <span className="text-xs font-semibold tracking-[.14em] text-amber-700">COMMUNAUTÉ TLC</span>
      <h1 className="mt-2 text-3xl font-semibold">Adhésions et membres</h1>
      <p className="mt-2 max-w-3xl text-slate-600">Examinez les demandes en ligne et ajoutez les membres qui ne peuvent pas remplir le formulaire. Ces informations restent réservées à l’administration.</p>
    </header>

    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <p className="text-sm font-medium text-amber-950">Compteur officiel du site</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{loading ? "…" : officialTotal} membres</p>
      <p className="mt-1 text-sm text-slate-700">80 membres déjà présents + {count("approved")} adhésion(s) en ligne acceptée(s) + {manualMembers.length} ajout(s) manuel(s). Ajoutez manuellement uniquement les personnes qui ne sont pas déjà comprises dans les 80.</p>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold">Ajouter un membre manuellement</h2>
      <p className="mt-1 text-sm text-slate-600">Pour les membres qui n’ont pas de téléphone ou ne peuvent pas utiliser le formulaire en ligne. Aucun e-mail n’est requis.</p>
      <form onSubmit={addManualMember} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium text-slate-800">Nom complet
          <input required minLength={2} maxLength={100} value={manualName} onChange={(event) => setManualName(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5" placeholder="Nom du membre" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-800">Profil (facultatif)
          <input maxLength={80} value={manualProfile} onChange={(event) => setManualProfile(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5" placeholder="Étudiant, chercheur…" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-800 sm:col-span-2">Note (facultative)
          <input maxLength={300} value={manualNote} onChange={(event) => setManualNote(event.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5" placeholder="Repère utile pour l’administration" />
        </label>
        <div className="sm:col-span-2"><button disabled={adding} className="rounded-xl bg-[#06142d] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{adding ? "Ajout…" : "Ajouter à la liste officielle"}</button></div>
      </form>
      {manualMembers.length > 0 && <div className="mt-5 border-t border-slate-100 pt-4">
        <h3 className="font-semibold">Membres ajoutés manuellement ({manualMembers.length})</h3>
        <ul className="mt-3 divide-y divide-slate-100">
          {manualMembers.map((member) => <li key={member.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm">
            <span className="font-medium text-slate-900">{member.name}{member.profile ? ` — ${member.profile}` : ""}</span>
            <span className="text-slate-500">Ajouté le {new Date(member.createdAt).toLocaleDateString("fr-FR")}{member.note ? ` · ${member.note}` : ""}</span>
          </li>)}
        </ul>
      </div>}
    </section>

    <div className="flex flex-wrap gap-2">
      {([['pending', `En attente (${count("pending")})`], ['approved', `Adhésions acceptées (${count("approved")})`], ['rejected', `Refusées (${count("rejected")})`], ['all', `Toutes les demandes (${applications.length})`]] as const).map(([value, label]) => <button key={value} onClick={() => setFilter(value)} className={`rounded-full border px-4 py-2.5 text-sm font-semibold ${filter === value ? "border-[#06142d] bg-[#06142d] text-white" : "border-slate-200 bg-white text-slate-800"}`}>{label}</button>)}
      <button onClick={() => void load()} disabled={loading} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm">Actualiser</button>
    </div>
    {error && <FeedbackMessage kind="error" message={error} />}
    {notice && <FeedbackMessage kind="success" message={notice} />}
    {loading ? <p>Chargement des demandes…</p> : shown.length === 0 ? <p className="rounded-2xl border border-slate-200 bg-white p-6">Aucune demande dans cette catégorie.</p> : <div className="grid gap-4">
      {shown.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="text-xl font-semibold text-slate-900">{item.name}</h2><a href={`mailto:${item.email}`} className="text-sm text-amber-800 underline">{item.email}</a></div>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">{statusLabels[item.status]}</span>
        </div>
        <div className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <p><strong>Profil :</strong> {profileLabels[item.profile] || item.profile}</p>
          <p><strong>Pays :</strong> {item.country || "Non renseigné"}</p>
          {item.organization && <p><strong>Organisation :</strong> {item.organization}</p>}
          <p><strong>Demande :</strong> {new Date(item.createdAt).toLocaleDateString("fr-FR")}</p>
          <p><strong>Adresse e-mail :</strong> {item.emailVerifiedAt ? "Vérifiée" : "À vérifier"}</p>
        </div>
        <p className="mt-3 text-sm"><strong>Participation :</strong> {item.interests.map((interest) => interestLabels[interest] || interest).join(", ")}</p>
        {item.message && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{item.message}</p>}
        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          {item.status !== "approved" && <button disabled={working === item.id || !item.emailVerifiedAt} onClick={() => void review(item.id, "approved")} className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">{item.emailVerifiedAt ? "Accepter et activer le compte" : "En attente de vérification e-mail"}</button>}
          {item.status !== "rejected" && <button disabled={working === item.id} onClick={() => void review(item.id, "rejected")} className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-800">Refuser</button>}
          {item.status !== "pending" && <button disabled={working === item.id} onClick={() => void review(item.id, "pending")} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Mettre en attente</button>}
        </div>
      </article>)}
    </div>}
  </div>;
}
