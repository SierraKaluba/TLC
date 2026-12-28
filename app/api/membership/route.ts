import { createHash, randomBytes } from "node:crypto";
import { appendRecord, deleteRecord } from "@/lib/database";
import { memberId } from "@/lib/member-auth";
import { sendMembershipVerificationEmail } from "@/lib/membership-email";
import { isSameRequestOrigin, membershipEmailOrigin } from "@/lib/request-origin";
import { publicMember, validateMembershipCardInput, type MemberAccount } from "@/lib/membership";
import { checkRateLimit, recordRateLimitFailure } from "@/lib/rate-limit";

export const runtime = "nodejs";
const LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isSameRequestOrigin(request, origin))
    return Response.json({ error: "Origine refusée." }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "Format invalide." }, { status: 415 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `membership-apply:${ip}`;
  const throttle = checkRateLimit(key, LIMIT);
  if (!throttle.allowed) return Response.json({ error: "Trop de demandes. Réessayez ultérieurement." }, {
    status: 429, headers: { "Retry-After": String(throttle.retryAfterSeconds) },
  });
  const bodyText = await request.text().catch(() => "");
  if (bodyText.length > 200000) return Response.json({ error: "Demande trop volumineuse." }, { status: 413 });
  let parsed: unknown;
  try { parsed = JSON.parse(bodyText); } catch { return Response.json({ error: "Informations invalides." }, { status: 400 }); }
  if (parsed && typeof parsed === "object" && "website" in parsed && (parsed as { website?: unknown }).website)
    return Response.json({ status: "pending" }, { status: 201 });

  const validation = validateMembershipCardInput(parsed);
  if (!validation.ok) return Response.json({ error: validation.error }, { status: 400 });
  recordRateLimitFailure(key, LIMIT);

  const { consent: _consent, ...information } = validation.value;
  void _consent;
  const createdAt = new Date().toISOString();
  const verificationToken = randomBytes(32).toString("hex");
  const account: MemberAccount = {
    ...information,
    id: memberId(information.email),
    status: "pending",
    createdAt,
    consentAt: createdAt,
    verificationTokenHash: createHash("sha256").update(verificationToken).digest("hex"),
    verificationExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
  try {
    await appendRecord("membership-accounts", account, "member");
    try {
      await sendMembershipVerificationEmail(account, verificationToken, membershipEmailOrigin(request));
    } catch {
      await deleteRecord("membership-accounts", account.id).catch(() => false);
      return Response.json({ error: "L’e-mail de confirmation n’a pas pu être envoyé. Réessayez plus tard ou contactez TLC." }, { status: 503 });
    }
    return Response.json({ member: publicMember(account) }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "23505")
      return Response.json({ error: "Une demande existe déjà pour cet e-mail. Contactez TLC si vous êtes déjà membre." }, { status: 409 });
    return Response.json({ error: "Impossible d’enregistrer la demande pour le moment." }, { status: 503 });
  }
}
