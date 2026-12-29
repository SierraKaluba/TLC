import { createHash, randomBytes } from "node:crypto";
import { readCollection, updateRecord } from "@/lib/database";
import { memberId } from "@/lib/member-auth";
import { memberNumber, type MemberAccount } from "@/lib/membership";
import { sendMemberLoginLinkEmail } from "@/lib/membership-email";
import { isSameRequestOrigin, membershipEmailOrigin } from "@/lib/request-origin";
import { checkRateLimit, recordRateLimitFailure } from "@/lib/rate-limit";

export const runtime = "nodejs";
const LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isSameRequestOrigin(request, origin)) return Response.json({ error: "Origine refusée." }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `member-login:${ip}`;
  const limit = checkRateLimit(key, LIMIT);
  if (!limit.allowed) return Response.json({ error: "Trop de tentatives. Réessayez dans quelques minutes." }, { status: 429 });
  const data = await request.json().catch(() => null);
  const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
  const number = typeof data?.memberNumber === "string" ? data.memberNumber.trim().toUpperCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !/^TLC-\d{4}-[A-F0-9]{8}$/.test(number))
    return Response.json({ error: "Vérifiez votre adresse e-mail et votre numéro de membre." }, { status: 400 });

  try {
    const accounts = await readCollection<MemberAccount>("membership-accounts");
    const account = accounts.find(item => item.id === memberId(email) && memberNumber(item.id, item.createdAt) === number);
    if (!account || account.status !== "approved" || !account.emailVerifiedAt) {
      recordRateLimitFailure(key, LIMIT);
      return Response.json({ error: "La connexion est disponible après confirmation de l’e-mail et validation de l’adhésion par TLC." }, { status: 403 });
    }

    const token = randomBytes(32).toString("hex");
    const updated: MemberAccount = {
      ...account,
      loginTokenHash: createHash("sha256").update(token).digest("hex"),
      loginTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
    if (!await updateRecord("membership-accounts", updated)) throw new Error("Member record disappeared");
    try {
      await sendMemberLoginLinkEmail(updated, token, membershipEmailOrigin(request));
    } catch {
      await updateRecord("membership-accounts", { ...updated, loginTokenHash: undefined, loginTokenExpiresAt: undefined }).catch(() => false);
      throw new Error("Member login email could not be sent");
    }
    return Response.json({ ok: true, message: "Un lien de connexion à usage unique a été envoyé à votre adresse e-mail." });
  } catch {
    return Response.json({ error: "Impossible d’envoyer le lien de connexion pour le moment." }, { status: 503 });
  }
}
