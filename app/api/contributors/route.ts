import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { deleteRecord, readCollection, updateRecord, appendRecord } from "@/lib/database";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin-auth";
import type { Contributor } from "@/lib/types";
import fallbackContributors from "@/data/contributors.json";
import { getOrganizationContributors } from "@/lib/github-contributors";

export async function GET() {
  let storedContributors: Contributor[] = fallbackContributors;
  try {
    const contributors = await readCollection<Contributor>("contributors");
    if (contributors.length) storedContributors = contributors;
  } catch (error) {
    console.error("Failed to load contributors from the database; using bundled fallback data.", error);
  }

  try {
    const githubContributors = await getOrganizationContributors();
    const storedByLogin = new Map(
      storedContributors.map((contributor) => [
        contributor.github.replace(/\/$/, "").split("/").pop()?.toLowerCase(),
        contributor,
      ]),
    );
    const githubLogins = new Set(githubContributors.map((contributor) => contributor.name.toLowerCase()));
    const mergedContributors = githubContributors.map((contributor) => {
      const stored = storedByLogin.get(contributor.name.toLowerCase());
      return stored ? { ...contributor, ...stored, contributions: contributor.contributions } : contributor;
    });

    return NextResponse.json([
      ...mergedContributors,
      ...storedContributors.filter((contributor) => {
        const login = contributor.github.replace(/\/$/, "").split("/").pop()?.toLowerCase();
        return !login || !githubLogins.has(login);
      }),
    ]);
  } catch (error) {
    console.error("Failed to load GitHub organization contributors; using stored profiles.", error);
    return NextResponse.json(storedContributors satisfies Contributor[]);
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || typeof body.github !== "string") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const contributor = await appendRecord<Contributor>("contributors", {
    id: randomUUID(),
    name: body.name.trim(),
    github: body.github.trim(),
    avatar: typeof body.avatar === "string" ? body.avatar : undefined,
  }, "contributor");
  return NextResponse.json(contributor, { status: 201 });
}

export async function PUT(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const current = (await readCollection<Contributor>("contributors")).find((item) => item.id === body.id);
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const updated = { ...current, ...body } as Contributor;
  await updateRecord("contributors", updated);
  return NextResponse.json(updated);
}

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return unauthorizedResponse();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteRecord("contributors", id);
  return NextResponse.json({ success: true });
}
