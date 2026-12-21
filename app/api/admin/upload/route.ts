import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";

export const runtime = "nodejs";

const BUCKET = "tlc-media";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

function getSupabaseUrl() {
  const configured = process.env.SUPABASE_URL;
  if (configured) {
    const url = new URL(configured);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) {
      throw new Error("SUPABASE_URL must be an HTTPS Supabase project URL.");
    }
    return url.origin;
  }

  const databaseUrl = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("Configure SUPABASE_URL or a Supabase DATABASE_URL.");
  const database = new URL(databaseUrl);
  if (database.hostname.endsWith(".supabase.co")) return `https://${database.hostname}`;
  const projectRef = decodeURIComponent(database.username).split(".")[1];
  if (!projectRef) throw new Error("Could not determine the Supabase project URL.");
  return `https://${projectRef}.supabase.co`;
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    return NextResponse.json({ error: "Le stockage d’images n’est pas configuré sur le serveur." }, { status: 503 });
  }

  let form: FormData;
  try { form = await request.formData(); }
  catch { return NextResponse.json({ error: "Fichier image invalide." }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choisissez une image à envoyer." }, { status: 400 });
  if (!Object.hasOwn(IMAGE_TYPES, file.type)) {
    return NextResponse.json({ error: "Formats acceptés : JPEG, PNG, WebP, AVIF et GIF." }, { status: 415 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "L’image doit peser moins de 5 Mo." }, { status: 413 });
  }

  try {
    const supabaseUrl = getSupabaseUrl();
    const authHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
    const bucketCheck = await fetch(`${supabaseUrl}/storage/v1/bucket/${BUCKET}`, { headers: authHeaders, cache: "no-store" });
    if (bucketCheck.status === 404) {
      const created = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({
          id: BUCKET,
          name: BUCKET,
          public: true,
          file_size_limit: MAX_FILE_SIZE,
          allowed_mime_types: Object.keys(IMAGE_TYPES),
        }),
        cache: "no-store",
      });
      if (!created.ok && created.status !== 409) {
        return NextResponse.json({ error: "Impossible de préparer le stockage public des images dans Supabase." }, { status: 502 });
      }
    } else if (!bucketCheck.ok) {
      return NextResponse.json({ error: "Impossible de vérifier le bucket TLC dans Supabase Storage." }, { status: 502 });
    } else {
      const bucket = await bucketCheck.json().catch(() => null);
      if (bucket?.public !== true) {
        return NextResponse.json({ error: "Le bucket « tlc-media » doit être public pour afficher les images du site." }, { status: 503 });
      }
    }

    const filePath = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${IMAGE_TYPES[file.type]}`;
    const upload = await fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}/${filePath}`, {
      method: "POST",
      headers: {
        ...authHeaders,
        "Content-Type": file.type,
        "Cache-Control": "max-age=31536000",
      },
      body: Buffer.from(await file.arrayBuffer()),
      cache: "no-store",
    });

    if (!upload.ok) {
      return NextResponse.json({ error: "Supabase n’a pas accepté l’image. Vérifiez la clé Storage et le bucket tlc-media." }, { status: 502 });
    }

    return NextResponse.json({ url: `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${filePath}` }, { status: 201 });
  } catch (error) {
    console.error("TLC image upload failed", error instanceof Error ? error.message : "Unknown upload error");
    return NextResponse.json({ error: "Envoi impossible. Vérifiez la configuration du stockage d’images." }, { status: 503 });
  }
}
