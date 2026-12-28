"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const leadership = [
  { name: "Gilbert Benwiz", role: "Fondateur", initials: "GB", image: "/Contributor/Fondateur.jpeg", description: "À l’origine du projet TLC, né d’une réflexion menée à Kindu sur les limites des données représentatives en intelligence artificielle." },
  { name: "Sierra Kaluba", role: "CEO", initials: "SK", image: "/Contributor/CEO.jpg", description: "Pilote la direction et la coordination générale de Tradition Learning Community." },
  { name: "Josue Kitumaini", role: "Lead Software Engineer", initials: "JK", image: "/Contributor/lead softwares ingeneer.jpeg", description: "Guide les choix d’ingénierie logicielle et la qualité technique des outils développés par TLC." },
  { name: "Ignace kasongo", role: "Community Manager", initials: "I", image: "/Contributor/CommunityManager.jpeg", description: "Anime les échanges, facilite la communication et aide les membres à participer aux activités de TLC." },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "#tlc", name: "Tradition Learning Community" },
    ...leadership.map((person) => ({
      "@type": "Person",
      name: person.name,
      jobTitle: person.role,
      description: person.description,
      image: person.image,
      worksFor: { "@id": "#tlc" },
    })),
  ],
};

export default function AboutLeadership() {
  const [selected, setSelected] = useState<(typeof leadership)[number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [selected]);

  return (
    <section className="new-section new-section-tint about-leadership" aria-labelledby="about-leadership-title">
      <div className="new-container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <span className="eyebrow">LES VISAGES DE TLC</span>
        <h2 id="about-leadership-title">Celles et ceux qui font vivre la communauté</h2>
        <p className="about-leadership-intro">Découvrez les personnes qui portent la vision, l’ingénierie et l’animation de TLC. Sélectionnez une personne pour en savoir plus sur son rôle.</p>
        <div className="about-leadership-grid">
          {leadership.map((person) => (
            <button className="about-leader-card" key={person.role} type="button" onClick={() => setSelected(person)} aria-label={`En savoir plus sur ${person.name}`}>
              {person.image ? (
                <img className="about-leader-avatar" src={person.image} alt={`Portrait de ${person.name}`} loading="lazy" />
              ) : (
                <span className="about-leader-avatar about-leader-initials" aria-hidden="true">{person.initials}</span>
              )}
              <h3>{person.name}</h3>
              <p>{person.role}</p>
              <span className="about-leader-hint">Voir la présentation</span>
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialogRef} className="about-person-dialog" aria-labelledby="about-person-name" aria-describedby="about-person-description" onClose={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
        {selected && <div className="about-person-dialog-layout">
          <div className="about-person-dialog-content">
            <button className="about-person-dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Fermer la présentation"><X aria-hidden="true" /></button>
            <span className="eyebrow">ÉQUIPE TLC</span>
            <h2 id="about-person-name">{selected.name}</h2>
            <p className="about-person-dialog-role">{selected.role}</p>
            <p id="about-person-description">{selected.description}</p>
            <p className="about-person-dialog-org">Tradition Learning Community (TLC)</p>
          </div>
          <div className="about-person-dialog-photo">
            {selected.image ? <img src={selected.image} alt={`Portrait de ${selected.name}`} /> : <span className="about-leader-initials" aria-hidden="true">{selected.initials}</span>}
          </div>
        </div>}
      </dialog>
    </section>
  );
}
