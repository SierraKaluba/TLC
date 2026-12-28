import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const textExtensions = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".json", ".md",
  ".html", ".htm", ".sql", ".ps1", ".yaml", ".yml", ".toml", ".xml", ".svg",
]);
const ignoredDirectories = new Set([".git", ".next", ".data", "coverage", "node_modules"]);
const mojibakePattern = /(?:\u00C3[\u0080-\u00BF]|\u00C3\u20AC|\u00E2[\u0080-\u2122]{2}|\u00C2[\u0080-\u00BF]|\u00F0\u0178|\uFFFD)/u;
const decoder = new TextDecoder("utf-8", { fatal: true });
const failures = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) walk(path.join(directory, entry.name));
      continue;
    }
    if (!textExtensions.has(path.extname(entry.name).toLowerCase())) continue;

    const filePath = path.join(directory, entry.name);
    const relativePath = path.relative(root, filePath);
    let contents;
    try {
      contents = decoder.decode(fs.readFileSync(filePath));
    } catch {
      failures.push(`${relativePath}: invalid UTF-8`);
      continue;
    }
    if (mojibakePattern.test(contents)) failures.push(`${relativePath}: suspicious mojibake or replacement character`);
  }
}

walk(root);

if (failures.length) {
  console.error("Encoding check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Encoding check passed: project text files are valid UTF-8 with no detected mojibake.");
}
