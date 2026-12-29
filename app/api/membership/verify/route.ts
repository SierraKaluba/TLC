import { createHash } from "node:crypto";
import { readCollection, updateRecord } from "@/lib/database";
import type { MemberAccount } from "@/lib/membership";
import { membershipEmailOrigin } from "@/lib/request-origin";

export const runtime = "nodejs";

function result(request: Request, status: "success" | "invalid" | "expired") {
  const url = new URL("/join", membershipEmailOrigin(request));
  url.searchParams.set("emailVerification", status);
  return Response.redirect(url, 303);
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!/^[a-f0-9]{64}$/.test(token)) return result(request, "invalid");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  try {
    const accounts = await readCollection<MemberAccount>("membership-accounts");
    const account = accounts.find((item) => item.verificationTokenHash === tokenHash);
    if (!account) return result(request, "invalid");
    if (!account.verificationExpiresAt || Date.parse(account.verificationExpiresAt) < Date.now()) return result(request, "expired");
    const updated: MemberAccount = {
      ...account,
      emailVerifiedAt: new Date().toISOString(),
      verificationTokenHash: undefined,
      verificationExpiresAt: undefined,
    };
    if (!await updateRecord("membership-accounts", updated)) return result(request, "invalid");
    return result(request, "success");
  } catch {
    return result(request, "invalid");
  }
}
