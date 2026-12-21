// Fails when a documented component is missing from the skill's lookup table,
// so an agent that reads only the skill can find every part.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const DOCS = join(ROOT, "apps/site/docs/components");
const SKILL = join(ROOT, "skills/risinghq-ui/SKILL.md");

const table = readFileSync(SKILL, "utf8")
  .split("\n")
  .filter((line) => line.startsWith("|"))
  .join("\n");

const missing = readdirSync(DOCS)
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => file.slice(0, -".mdx".length))
  .filter((name) => name !== "index" && !table.includes(`\`${name}\``));

if (missing.length > 0) {
  console.error(`Not in the table of ${SKILL}: ${missing.join(", ")}`);
  process.exit(1);
}
