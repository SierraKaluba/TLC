"use client";

import { useEffect, useState, type FormEvent } from "react";
import { memberInterests, memberProfiles, type PublicMember } from "@/lib/membership";
import FeedbackMessage from "@/components/feedback-message";
import MembershipCard from "@/components/membership-card";

export default function MembershipCardRequestForm() {
  const [submitting, setSubmitting] = useState(false);
  const [member, setMember] = useState<PublicMember | null>(null);
  const [error, setError] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [verificationNotice, setVerificationNotice] = useState("");

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("emailVerification");
    if (status === "success") setVerificationNotice("Adresse e-mail confirmée. TLC peut maintenant examiner votre demande.");
    if (status === "expired") setVerificationNotice("Ce lien de confirmation a expiré. Envoyez une nouvelle demande d’adhésion.");
    if (status === "invalid") setVerificationNotice("Ce lien de confirmation est invalide ou a déjà été utilisé.");
  }, []);

  async function readProfilePhoto(file?: File) {
    setProfilePhoto("");
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Choisissez une image de 5 Mo maximum.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const compressed = canvas.toDataURL("image/jpeg", 0.78);
      if (compressed.length > 180_000) throw new Error("Photo trop volumineuse après compression.");
      setProfilePhoto(compressed);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de lire cette image.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name"),
      email: data.get("email"),
      profile: data.get("profile"),
      country: data.get("country"),
      organization: data.get("organization"),
      interests: data.getAll("interests"),
      message: data.get("message"),
      profilePhoto,
      consent: data.get("consent") === "on",
      website: data.get("website"),
    };
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.member) throw new Error(result?.error || "Impossible d’enregistrer la demande.");
      setMember(result.member as PublicMember);
      form.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enregistrement indisponible.");
    } finally {
      setSubmitting(false);
    }
  }

  if (member) return <div className="space-y-5" role="status">
    <div className="tlc-member-success"><span className="tlc-member-success-mark" aria-hidden="true">✓</span><h2>Vérifiez votre adresse e-mail</h2><p>Nous vous avons envoyé un lien de confirmation. Après confirmation, TLC examinera votre demande. Vous pouvez déjà télécharger votre carte provisoire ; votre inscription comptera dans le nombre officiel des membres après validation.</p></div>
    <MembershipCard member={member} />
  </div>;

  return <>
    {verificationNotice && <p className="tlc-member-success" role="status">{verificationNotice}</p>}
    <form className="tlc-member-form" onSubmit={submit}>
    <label className="tlc-member-photo-field">Photo pour la carte (facultative)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void readProfilePhoto(event.target.files?.[0])} /><small>JPG, PNG ou WebP · 5 Mo maximum</small></label>
    {profilePhoto && <img className="tlc-member-photo-preview" src={profilePhoto} alt="Aperçu de la photo pour la carte" />}
    <div className="tlc-member-form-grid">
      <label>Nom complet *<input name="name" required maxLength={100} autoComplete="name" placeholder="Votre nom" /></label>
      <label>Adresse e-mail *<input name="email" required type="email" maxLength={254} autoComplete="email" placeholder="vous@exemple.com" /></label>
      <label>Profil *<select name="profile" required defaultValue=""><option value="" disabled>Choisissez votre profil</option>{memberProfiles.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label>Pays<input name="country" maxLength={90} autoComplete="country-name" placeholder="Votre pays" /></label>
      <label className="tlc-member-wide">Organisation ou établissement (facultatif)<input name="organization" maxLength={120} placeholder="Université, entreprise, association…" /></label>
    </div>
    <fieldset className="tlc-member-interests"><legend>Comment souhaitez-vous participer ? *</legend><p>Vous pouvez choisir plusieurs possibilités.</p><div>{memberInterests.map(({ value, label }) => <label key={value}><input type="checkbox" name="interests" value={value} /><span>{label}</span></label>)}</div></fieldset>
    <label className="tlc-member-message">Quelques mots sur votre motivation (facultatif)<textarea name="message" maxLength={1200} rows={3} placeholder="Vos intérêts, compétences ou propositions" /></label>
    <label className="tlc-member-consent"><input type="checkbox" name="consent" required /><span>J’accepte que TLC conserve ces informations et ma photo pour vérifier mon adresse e-mail, examiner ma demande et établir ma carte membre. Mon nom et mon e-mail ne seront pas publiés sur le site.</span></label>
    <div className="tlc-member-honey" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
    {error && <FeedbackMessage kind="error" message={error} />}
    <button type="submit" disabled={submitting} className="button button-gold tlc-member-submit">{submitting ? "Envoi en cours…" : "Envoyer la demande et créer ma carte"}</button>
    <p className="tlc-member-help">Aucun mot de passe n’est nécessaire. Les demandes acceptées apparaîtront dans le compteur officiel des membres.</p>
    </form>
  </>;
}
