// Fails when Solid and React both export a part that Vue lacks and the docs do
// not say so. frameworks.mdx names every component file Vue does not have yet;
// a file Vue does have must export all of its parts.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const PACKAGES = join(ROOT, "packages");
const PAGE = join(ROOT, "apps/site/docs/frameworks.mdx");
const LIST_HEADING = "### Not in Vue yet";

/** Files that no page documents as a component of their own. */
const INTERNAL = new Set(["icons"]);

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
  return [...exportsOf(source("solid", name, "tsx"))].filter((part) =>
    react.has(part),
  );
}

/** The component files frameworks.mdx lists as missing from Vue. */
function listedMissing(): Set<string> {
  const [, section = ""] = readFileSync(PAGE, "utf8").split(LIST_HEADING);
  const list = section.split(/^#+ /m)[0]!;
  return new Set([...list.matchAll(/`([\w-]+)`/g)].map(([, name]) => name!));
}

const shared = readdirSync(join(PACKAGES, "solid/src"))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -".tsx".length))
  .filter((name) => !INTERNAL.has(name))
  .filter((name) => existsSync(source("react", name, "tsx")));

const problems: string[] = [];
const listed = listedMissing();

for (const name of shared) {
  const path = source("vue", name, "ts");
  if (!existsSync(path)) {
    if (!listed.delete(name)) problems.push(`${name}: not in Vue, not listed`);
    continue;
  }

  const has = exportsOf(path);
  const missing = owed(name).filter((part) => !has.has(part));
  if (missing.length > 0)
    problems.push(`${name}: Vue lacks ${missing.join(", ")}`);
}

for (const name of listed)
  problems.push(`${name}: listed as missing, but Vue has it or no one does`);

if (problems.length > 0) {
  console.error(`Vue is behind (${PAGE}):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
