// Fails when a stylesheet the kit ships styles a class without the `ui-`
// prefix. A project's own `.page` or `.tile` must never meet the kit's.

import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const SHEETS = "packages/*/src/**/*.css";

/** The kit's prefix, and that of the map library whose markup it restyles. */
const ALLOWED = /^(?:ui|maplibregl)-/;

const NOT_SELECTORS = /\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|url\([^)]*\)/g;
const CLASS = /(?<![\w-])\.([a-zA-Z][\w-]*)/g;
const PARTIAL = /@(?:import|layer)[^;{]*;/g;

const faults: string[] = [];
for (const sheet of globSync(SHEETS, { cwd: ROOT }).toSorted()) {
  const css = readFileSync(join(ROOT, sheet), "utf8");
  const selectors = css.replaceAll(NOT_SELECTORS, "").replaceAll(PARTIAL, "");

  const names = new Set(
    [...selectors.matchAll(CLASS)].map(([, name]) => name!),
  );
  for (const name of names) {
    if (!ALLOWED.test(name)) faults.push(`${sheet}: .${name}`);
  }
}

if (faults.length > 0) {
  console.error("Classes a project could use too; start them with ui-:");
  for (const fault of faults) console.error(`  ${fault}`);
  process.exit(1);
}
console.log("class-names: every class the kit styles starts with ui-");
