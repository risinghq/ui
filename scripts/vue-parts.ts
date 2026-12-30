// Fails when Solid and React both export a part that Vue lacks.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PACKAGES = join(import.meta.dirname, "../packages");

/** Files that no page documents as a component of their own. */
const INTERNAL = new Set(["icons", "panel"]);

/** How a framework hands state down is its own affair. */
const isWiring = (part: string) => part.endsWith("Context");

/** The names a module exports, whether declared in place or in a list. */
function exportsOf(path: string): Set<string> {
  const source = readFileSync(path, "utf8");
  const declared = source.matchAll(
    /^export (?:async )?(?:type|function|const|class) (\w+)/gm,
  );
  const lists = source.matchAll(/^export (?:type )?\{([^}]*)\}/gm);

  const listed = [...lists].flatMap(([, list = ""]) =>
    list
      .split(",")
      .map((item) => item.trim().replace(/^type /, ""))
      .filter(Boolean)
      .map((item) => item.split(" as ").at(-1)!),
  );
  return new Set([...[...declared].map(([, name]) => name!), ...listed]);
}

const source = (adapter: string, name: string, extension: string) =>
  join(PACKAGES, adapter, "src", `${name}.${extension}`);

/** The parts of one file that Vue owes: those Solid and React share. */
function owed(name: string): string[] {
  const react = exportsOf(source("react", name, "tsx"));
  return [...exportsOf(source("solid", name, "tsx"))].filter(
    (part) => react.has(part) && !isWiring(part),
  );
}

function missingFrom(name: string): string[] {
  const path = source("vue", name, "ts");
  const has = existsSync(path) ? exportsOf(path) : new Set<string>();
  return owed(name).filter((part) => !has.has(part));
}

const shared = readdirSync(join(PACKAGES, "solid/src"))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -".tsx".length))
  .filter((name) => !INTERNAL.has(name))
  .filter((name) => existsSync(source("react", name, "tsx")));

const problems = shared
  .map((name) => ({ name, missing: missingFrom(name) }))
  .filter(({ missing }) => missing.length > 0)
  .map(({ name, missing }) => `${name}: Vue lacks ${missing.join(", ")}`);

if (problems.length > 0) {
  console.error(`Vue is behind:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
