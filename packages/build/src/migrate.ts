/**
 * `ui migrate`: renames a project's custom properties to the kit's names in
 * one simultaneous pass, so a map may chain or swap names (`--bg` to
 * `--surface` while `--surface` becomes `--card-bg`). Every occurrence of a
 * mapped name is renamed: declarations, `var()` reads, `setProperty` calls and
 * Tailwind arbitrary values alike.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, relative } from "node:path";

export const SOURCE_EXTENSIONS = new Set([
  ".astro",
  ".css",
  ".html",
  ".js",
  ".jsx",
  ".mdx",
  ".svelte",
  ".ts",
  ".tsx",
  ".vue",
]);
const SKIPPED_DIRS = new Set([".git", "dist", "node_modules"]);
const NAME = /(?<![\w-])--[A-Za-z_][\w-]*/g;
const DECLARATION = /(?<![\w-])(--[A-Za-z_][\w-]*)\s*:/g;

export interface Rename {
  file: string;
  line: number;
  from: string;
  to: string;
}

export interface MigrateResult {
  renames: Rename[];
  /** Files whose text changed, keyed by path relative to the root. */
  files: Map<string, string>;
}

/** Reads a map of `--from` to `--to`; the leading dashes are optional. */
export function parseMap(json: string): Map<string, string> {
  const raw: unknown = JSON.parse(json);
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("the map must be a JSON object of names to names");
  }
  const map = new Map<string, string>();
  for (const [from, to] of Object.entries(raw)) {
    if (typeof to !== "string")
      throw new Error(`${from}: target must be a string`);
    map.set(dashed(from), dashed(to));
  }
  return map;
}

function dashed(name: string): string {
  return name.startsWith("--") ? name : `--${name}`;
}

/** Every source file under `dirs`, skipping dependencies and build output. */
export function sourceFiles(root: string, dirs: string[]): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) walk(path);
      } else if (SOURCE_EXTENSIONS.has(extname(entry.name))) {
        files.push(path);
      }
    }
  };
  for (const dir of dirs) walk(join(root, dir));
  return files.sort();
}

/**
 * Plans the renames. It throws when a target is a name the project already
 * declares and the map does not move away, since the rename would merge two
 * tokens into one.
 */
export function planMigration(
  root: string,
  files: string[],
  map: Map<string, string>,
): MigrateResult {
  const texts = files.map(
    (file) => [relative(root, file), readFileSync(file, "utf8")] as const,
  );
  const declared = new Set<string>();
  for (const [, text] of texts) {
    for (const match of text.matchAll(DECLARATION)) declared.add(match[1]!);
  }
  const clashes = [...new Set(map.values())].filter(
    (to) => declared.has(to) && !map.has(to),
  );
  if (clashes.length) {
    throw new Error(`the project already declares ${clashes.join(", ")}`);
  }

  const renames: Rename[] = [];
  const changed = new Map<string, string>();
  for (const [file, text] of texts) {
    const lines = text.split("\n");
    let touched = false;
    const next = lines.map((line, index) =>
      line.replaceAll(NAME, (name) => {
        const to = map.get(name);
        if (to === undefined) return name;
        touched = true;
        renames.push({ file, line: index + 1, from: name, to });
        return to;
      }),
    );
    if (touched) changed.set(file, next.join("\n"));
  }
  return { renames, files: changed };
}

export function writeMigration(root: string, result: MigrateResult): void {
  for (const [file, text] of result.files)
    writeFileSync(join(root, file), text);
}
