import { createHash } from "node:crypto";
import { consumeMemberLoginToken } from "@/lib/database";
import { memberSessionCookie } from "@/lib/member-auth";
import { membershipEmailOrigin } from "@/lib/request-origin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const url = new URL("/", membershipEmailOrigin(request));
  const token = requestUrl.searchParams.get("token") || "";
  if (!/^[a-f0-9]{64}$/.test(token)) {
    url.pathname = "/member/login";
    url.search = "?login=invalid";
    return Response.redirect(url, 303);
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const account = await consumeMemberLoginToken(tokenHash);
    if (!account || account.status !== "approved" || !account.emailVerifiedAt) {
      url.pathname = "/member/login";
      url.search = "?login=expired";
      return Response.redirect(url, 303);
    }
    url.pathname = "/member";
    url.search = "";
    const response = Response.redirect(url, 303);
    response.headers.set("Set-Cookie", memberSessionCookie(account.id));
    return response;
  } catch {
    url.pathname = "/member/login";
    url.search = "?login=unavailable";
    return Response.redirect(url, 303);
  }
}
