import { appendRecord, readCollection } from "@/lib/database";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import { isSameRequestOrigin } from "@/lib/request-origin";

export const runtime = "nodejs";

type ManualMember = {
  id: string;
  name: string;
  profile?: string;
  note?: string;
  createdAt: string;
};

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();
  try {
    const members = await readCollection<ManualMember>("manual-members");
    return Response.json(members.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Impossible de charger les membres ajoutés manuellement." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();
  const origin = request.headers.get("origin");
  if (origin && !isSameRequestOrigin(request, origin))
    return Response.json({ error: "Origine refusée." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const profile = typeof body?.profile === "string" ? body.profile.trim() : "";
  const note = typeof body?.note === "string" ? body.note.trim() : "";
  if (name.length < 2 || name.length > 100 || profile.length > 80 || note.length > 300)
    return Response.json({ error: "Vérifiez le nom et les informations du membre." }, { status: 400 });

  try {
    const member = await appendRecord<{ id?: string; name: string; profile?: string; note?: string; createdAt: string }>("manual-members", {
      name,
      profile: profile || undefined,
      note: note || undefined,
      createdAt: new Date().toISOString(),
    }, "manual-member");
    return Response.json({ member }, { status: 201 });
  } catch {
    return Response.json({ error: "Impossible d’enregistrer ce membre." }, { status: 503 });
  }
}
