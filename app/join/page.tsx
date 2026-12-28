import type { Metadata } from "next";
import MembershipCardRequestForm from "@/components/membership-card-request-form";
import "./membership.css";

export const metadata: Metadata = {
  title: "Rejoindre Tradition Learning Community",
  description: "Devenir membre de TLC, contribuer à la recherche et aux projets, participer comme bénévole, partenaire ou sponsor.",
};

export default function JoinPage() {
  return <main className="tlc-join-page">
    <div className="new-container tlc-join-layout">
      <div className="tlc-join-intro">
        <span className="eyebrow">MEMBRES ET PARTICIPATION</span>
        <h1>Rejoindre Tradition Learning Community</h1>
        <p>TLC rassemble des personnes qui font avancer la recherche en intelligence artificielle. Chercheurs, étudiants, ingénieurs, bénévoles, organisations et partenaires peuvent participer selon leurs compétences et leurs intérêts.</p>
        <p>Envoyez votre demande d’adhésion ici. Une carte membre sera créée après l’envoi, puis votre inscription sera examinée par l’équipe TLC.</p>
      </div>
      <div className="tlc-join-form-card"><MembershipCardRequestForm /></div>
    </div>
  </main>;
}
