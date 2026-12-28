import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

describe("project text encoding", () => {
  it("keeps text files valid UTF-8 and rejects mojibake", () => {
    execFileSync(process.execPath, [path.join(process.cwd(), "scripts", "check-encoding.mjs")], {
      cwd: process.cwd(),
      stdio: "pipe",
    });
  });

  it("keeps the root HTML document declared in French", async () => {
    const { readFile } = await import("node:fs/promises");
    const layout = await readFile(path.join(process.cwd(), "app", "layout.tsx"), "utf8");
    expect(layout).toMatch(/<html\s+lang="fr"/);
  });
});
