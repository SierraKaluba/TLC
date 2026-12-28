import { readCollection } from "@/lib/database";
import type { MemberAccount } from "@/lib/membership";

export const runtime = "nodejs";

export async function GET() {
  try {
    const accounts = await readCollection<MemberAccount>("membership-accounts");
    const count = accounts.filter((account) => account.status === "approved").length;
    return Response.json({ count }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Impossible de charger le nombre de membres." }, { status: 503 });
  }
}
