import type { MemberAccount } from "@/lib/membership";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] || character);
}

async function sendEmail(to: string, subject: string, text: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MEMBERSHIP_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Email membership provider is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Membership email could not be sent (${response.status})`);
}

export async function sendMembershipVerificationEmail(member: MemberAccount, token: string, baseUrl: string) {
  const link = new URL(`/api/membership/verify?token=${encodeURIComponent(token)}`, baseUrl).toString();
  const name = escapeHtml(member.name);
  await sendEmail(
    member.email,
    "Confirmez votre adresse e-mail pour TLC",
    `Bonjour ${member.name},\n\nConfirmez votre adresse e-mail en ouvrant ce lien : ${link}\n\nCe lien expire dans 7 jours.`,
    `<p>Bonjour ${name},</p><p>Confirmez votre adresse e-mail pour que TLC puisse examiner votre demande d’adhésion.</p><p><a href="${link}">Confirmer mon adresse e-mail</a></p><p>Ce lien expire dans 7 jours.</p>`,
  );
}

export async function sendMemberLoginLinkEmail(member: MemberAccount, token: string, baseUrl: string) {
  const link = new URL(`/api/membership/login/verify?token=${encodeURIComponent(token)}`, baseUrl).toString();
  const name = escapeHtml(member.name);
  await sendEmail(
    member.email,
    "Votre lien de connexion TLC",
    `Bonjour ${member.name},\n\nOuvrez ce lien pour vous connecter à votre espace membre TLC : ${link}\n\nCe lien est à usage unique et expire dans 15 minutes. Si vous n’avez pas demandé cette connexion, ignorez cet e-mail.`,
    `<p>Bonjour ${name},</p><p>Ouvrez ce lien pour vous connecter à votre espace membre TLC :</p><p><a href="${link}">Ouvrir mon espace membre</a></p><p>Ce lien est à usage unique et expire dans 15 minutes. Si vous n’avez pas demandé cette connexion, ignorez cet e-mail.</p>`,
  );
}

export async function sendMembershipDecisionEmail(member: MemberAccount) {
  const accepted = member.status === "approved";
  const subject = accepted ? "Votre adhésion TLC est acceptée" : "Mise à jour de votre demande TLC";
  const message = accepted
    ? "Votre adresse e-mail a été vérifiée et votre demande d’adhésion à Tradition Learning Community est acceptée. Vous êtes ajouté à la liste officielle des membres de TLC."
    : "Après examen, TLC ne peut pas accepter votre demande d’adhésion pour le moment. Vous pouvez répondre à cet e-mail pour contacter l’équipe.";
  const name = escapeHtml(member.name);
  await sendEmail(member.email, subject, `Bonjour ${member.name},\n\n${message}`, `<p>Bonjour ${name},</p><p>${message}</p><p>Tradition Learning Community</p>`);
}
