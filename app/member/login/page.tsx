"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import "../../join/membership.css";
import FeedbackMessage from "@/components/feedback-message";

export default function MemberLogin() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("login");
    if (status === "expired") setError("Ce lien de connexion a expiré ou a déjà été utilisé. Demandez-en un nouveau.");
    if (status === "invalid") setError("Ce lien de connexion est invalide. Demandez-en un nouveau.");
    if (status === "unavailable") setError("La connexion est momentanément indisponible. Réessayez plus tard.");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/membership/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), memberNumber: data.get("memberNumber") }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok) throw new Error(json?.error || "Connexion indisponible.");
      setNotice(json?.message || "Consultez votre boîte e-mail pour continuer.");
      form.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Connexion indisponible.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="tlc-member-area"><div className="new-container">
    <div className="tlc-member-intro"><span className="eyebrow">ESPACE MEMBRE</span><h1>Connexion TLC</h1><p>Utilisez l’adresse e-mail de votre demande et le numéro imprimé sur votre carte. Nous vous enverrons un lien de connexion à usage unique.</p></div>
    <div className="tlc-member-panel">
      <form onSubmit={submit} className="tlc-member-login-form">
        <label>Adresse e-mail<input type="email" name="email" required autoComplete="email" /></label>
        <label>Numéro de membre<input type="text" name="memberNumber" required autoComplete="off" placeholder="TLC-2026-XXXXXXXX" pattern="TLC-[0-9]{4}-[A-Fa-f0-9]{8}" title="Format attendu : TLC-année-8 caractères hexadécimaux" /></label>
        {error && <FeedbackMessage kind="error" message={error} />}
        {notice && <p className="tlc-member-success" role="status">{notice}</p>}
        <button type="submit" disabled={busy} className="button button-gold">{busy ? "Envoi du lien…" : "Recevoir mon lien de connexion"}</button>
        <p className="tlc-member-help">La connexion est disponible après confirmation de votre e-mail et acceptation de votre demande par TLC. <Link href="/join">Rejoindre TLC</Link> · <Link href="/contact">Contacter l’équipe</Link>.</p>
      </form>
    </div>
  </div></main>;
}
