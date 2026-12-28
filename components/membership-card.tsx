"use client";

import { useEffect, useState } from "react";
import { memberProfiles, type PublicMember } from "@/lib/membership";

function cardNumber(id: string, createdAt: string) {
  const year = new Date(createdAt).getFullYear();
  return `TLC-${year}-${id.slice(0, 8).toUpperCase()}`;
}

function membershipRole(profile: string) {
  return memberProfiles.find((item) => item.value === profile)?.label ?? profile;
}

export default function MembershipCard({ member }: { member: PublicMember }) {
  const [isOpen, setIsOpen] = useState(false);
  const joinedAt = new Date(member.reviewedAt ?? member.createdAt);
  const date = Number.isNaN(joinedAt.getTime())
    ? ""
    : joinedAt.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const initials = member.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return <section className="tlc-member-card-panel" aria-labelledby="tlc-member-card-heading">
    <div className="tlc-member-card-heading-row">
      <div><h2 id="tlc-member-card-heading">Votre carte de membre</h2><p>{member.status === "approved" ? "Votre adhésion TLC est validée." : "Carte provisoire, en attente de validation par TLC."}</p></div>
      <button type="button" className="button button-gold" onClick={() => setIsOpen(true)}>Afficher ma carte</button>
    </div>
    {isOpen && <div className="tlc-member-card-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      <section className="tlc-member-card-modal" role="dialog" aria-modal="true" aria-labelledby="tlc-member-card-modal-title">
        <div className="tlc-member-card-modal-heading">
          <div><h2 id="tlc-member-card-modal-title">Votre carte de membre</h2><p>{member.status === "approved" ? "Votre adhésion TLC est validée." : "Carte provisoire, en attente de validation par TLC."}</p></div>
          <button type="button" className="tlc-member-card-close" onClick={() => setIsOpen(false)} aria-label="Fermer la fenêtre">×</button>
        </div>
        <article className="tlc-member-card-print" aria-label={`Carte de membre TLC de ${member.name}`}>
          <div className="tlc-member-card-wave tlc-member-card-wave-top" />
          <div className="tlc-member-card-wave tlc-member-card-wave-bottom" />
          <header className="tlc-member-card-brand">
            <img src="/Logo%20TLC%20d%E2%80%99intelligence%20dor%C3%A9e.png" alt="" />
            <div><strong>TLC</strong><span>Moins de données, plus d’intelligence</span></div>
          </header>
          <span className="tlc-member-card-title">CARTE DE MEMBRE</span>
          {member.status === "pending" && <span className="tlc-member-card-status">DEMANDE EN COURS</span>}
          {member.status === "rejected" && <span className="tlc-member-card-status">DEMANDE REFUSÉE</span>}
          <div className="tlc-member-card-information">
            <p><span>Nom</span><strong>{member.name}</strong></p>
            <p><span>Email</span><strong>{member.email}</strong></p>
            <p><span>Rôle</span><strong>{membershipRole(member.profile)}</strong></p>
            <p><span>N° membre</span><strong>{cardNumber(member.id, member.createdAt)}</strong></p>
            <p><span>Date d’adhésion</span><strong>{date}</strong></p>
          </div>
          <div className="tlc-member-card-portrait" aria-hidden="true">{member.profilePhoto ? <img src={member.profilePhoto} alt="" /> : <span>{initials || "TLC"}</span>}</div>
          <footer className="tlc-member-card-footer"><strong>Communauté TLC</strong><span>Recherche ouverte · Collaboration internationale</span></footer>
        </article>
        <div className="tlc-member-card-modal-actions">
          <p className="tlc-member-card-print-help">Choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.</p>
          <button type="button" className="button button-gold" onClick={() => window.print()}>Télécharger en PDF</button>
        </div>
      </section>
    </div>}
  </section>;
}
