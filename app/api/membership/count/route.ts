import { readCollection } from "@/lib/database";
import type { MemberAccount } from "@/lib/membership";

const HISTORICAL_MEMBER_COUNT = 80;

export const runtime = "nodejs";

export async function GET() {
  try {
    const accounts = await readCollection<MemberAccount>("membership-accounts");
    const manuallyAdded = await readCollection<{ id: string }>("manual-members");
    const count = HISTORICAL_MEMBER_COUNT
      + accounts.filter((account) => account.status === "approved").length
      + manuallyAdded.length;
    return Response.json({ count }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Impossible de charger le nombre de membres." }, { status: 503 });
  }
}
