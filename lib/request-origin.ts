export function requestOrigin(request: Request) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || new URL(request.url).host;
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol === "https" || forwardedProtocol === "http"
    ? forwardedProtocol
    : new URL(request.url).protocol.replace(":", "");
  try {
    return new URL(`${protocol}://${host}`).origin;
  } catch {
    return new URL(request.url).origin;
  }
}

export function membershipEmailOrigin(request: Request) {
  const configuredSiteUrl = process.env.SITE_URL?.trim() || process.env.URL_DU_SITE?.trim();
  if (configuredSiteUrl) {
    try {
      const url = new URL(configuredSiteUrl);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // Ignore an invalid optional SITE_URL and use the request host below.
    }
  }

  const origin = requestOrigin(request);
  const url = new URL(origin);
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (hostname !== "0.0.0.0" && hostname !== "::") return origin;

  if (process.env.NODE_ENV === "production") return "https://traditionlearning.org";
  return `http://localhost:${url.port || "3000"}`;
}

export function isSameRequestOrigin(request: Request, origin: string) {
  try {
    return new URL(origin).origin === requestOrigin(request);
  } catch {
    return false;
  }
}
