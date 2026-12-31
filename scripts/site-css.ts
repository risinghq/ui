// Fails when the site carries its own component styles. A site stylesheet may
// import @risinghq/ui stylesheets and set element defaults on :root; every
// other style belongs to a package component. No page may hold a <style>.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const SITE = join(ROOT, "apps/site");
const SKIP = new Set(["node_modules", "dist", ".astro", "public"]);
const MARKUP = /\.(astro|html|mdx|tsx)$/;

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

/** The top-level statements of a stylesheet that are not allowed. */
function stylesheetFaults(css: string): string[] {
  const faults: string[] = [];
  const body = css.replaceAll(/\/\*[\s\S]*?\*\//g, "");
  for (const match of body.matchAll(/@import\s+([^;]+);/g)) {
    const target = match[1]!.trim();
    if (!/^["']@risinghq\/ui\//.test(target)) {
      faults.push(`@import ${target}`);
    }
  }
  const rules = body.replaceAll(/@import[^;]+;/g, "");
  let depth = 0;
  let selector = "";
  for (const char of rules) {
    if (char === "{") {
      if (depth === 0 && !selector.trim().startsWith(":root")) {
        faults.push(selector.trim());
      }
      depth++;
      selector = "";
    } else if (char === "}") {
      depth--;
    } else if (depth === 0) {
      selector += char;
    }
  }
  return faults;
}

const faults: string[] = [];
for (const path of files(SITE)) {
  const name = relative(ROOT, path);
  if (path.endsWith(".css")) {
    for (const fault of stylesheetFaults(readFileSync(path, "utf8"))) {
      faults.push(`${name}: ${fault}`);
    }
  } else if (
    MARKUP.test(path) &&
    /<style[\s>]/.test(readFileSync(path, "utf8"))
  ) {
    faults.push(`${name}: <style> element`);
  }
}

if (faults.length > 0) {
  console.error(
    "Component styles in the site; move them into a package component:",
  );
  for (const fault of faults) console.error(`  ${fault}`);
  process.exit(1);
}
console.log("site-css: only tokens, imports and :root defaults");
