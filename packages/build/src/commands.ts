/**
 * The `ui` command line: `ui look`, `ui diff`, `ui migrate` and `ui stale`.
 * `main` returns the exit code so the commands run in tests without a child
 * process.
 */
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { diffPages, type DiffPage } from "./diff.ts";
import { lookAt } from "./look.ts";
import {
  parseMap,
  planMigration,
  sourceFiles,
  writeMigration,
} from "./migrate.ts";
import { findStale } from "./stale.ts";

const USAGE = `usage:
  ui look <file.html|url>... [--site] [--before file.html|url] [--out dir]
  ui diff <before-url> <after-url> [path...] [--pages file.json]
          [--cookie name=value]... [--out dir]
  ui migrate --map map.json [dir...] [--root dir] [--write]
  ui stale [dir...] [--root dir]`;

export async function main(argv: string[], log = console.log): Promise<number> {
  const [command, ...rest] = argv;
  try {
    if (command === "look") return await look(rest, log);
    if (command === "diff") return await diff(rest, log);
    if (command === "migrate") return migrate(rest, log);
    if (command === "stale") return stale(rest, log);
  } catch (error) {
    log(
      `ui ${command}: ${error instanceof Error ? error.message : String(error)}`,
    );
    return 2;
  }
  log(USAGE);
  return command === undefined || command === "help" || command === "--help"
    ? 0
    : 2;
}

async function look(
  argv: string[],
  log: (line: string) => void,
): Promise<number> {
  const { values, positionals: targets } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      site: { type: "boolean", default: false },
      before: { type: "string" },
      out: { type: "string" },
    },
  });
  if (!targets.length) throw new Error("needs a built page or a URL");
  if (values.before && targets.length > 1)
    throw new Error("--before compares one page");
  const out = resolve(values.out ?? join(tmpdir(), "ui-look"));

  const { site, before } = values;
  const looks = await lookAt({ targets, site, before, out });
  const defects = looks.flatMap((seen) =>
    seen.defects.map((text) => `${seen.target} ${seen.viewport}: ${text}`),
  );
  for (const defect of defects) log(defect);
  log(
    defects.length
      ? `FAIL ${defects.length} defects; pictures in ${out}`
      : `PASS; now look at the pictures in ${out}`,
  );
  return defects.length ? 1 : 0;
}

async function diff(
  argv: string[],
  log: (line: string) => void,
): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      pages: { type: "string" },
      cookie: { type: "string", multiple: true },
      out: { type: "string" },
    },
  });
  const [before, after, ...paths] = positionals;
  if (!before || !after) throw new Error("needs a before and an after URL");
  const pages: DiffPage[] = paths.map((path) => ({ path }));
  if (values.pages) pages.push(...readPages(values.pages));
  if (!pages.length) pages.push({ path: "/" });
  const cookies = (values.cookie ?? []).map((pair) => {
    const at = pair.indexOf("=");
    if (at < 1) throw new Error(`--cookie ${pair}: expected name=value`);
    return { name: pair.slice(0, at), value: pair.slice(at + 1) };
  });
  const out = resolve(values.out ?? join(tmpdir(), "ui-diff"));

  const results = await diffPages({ before, after, pages, cookies, out });
  for (const shot of results) {
    log(`${shot.path} ${shot.viewport} ${shot.scheme}: ${shot.pixels} px`);
  }
  const failed = results.filter((shot) => shot.pixels > 0).length;
  log(
    failed
      ? `FAIL ${failed} of ${results.length} shots differ; images in ${out}`
      : "PASS",
  );
  return failed ? 1 : 0;
}

/** A pages file is a JSON array of paths or `{ "path", "click" }` objects. */
function readPages(file: string): DiffPage[] {
  const raw: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(raw)) throw new Error(`${file}: expected a JSON array`);
  return raw.map((entry: unknown) => {
    if (typeof entry === "string") return { path: entry };
    if (typeof entry === "object" && entry !== null && "path" in entry) {
      const { path, click } = entry as { path: unknown; click?: unknown };
      if (
        typeof path === "string" &&
        (click === undefined || typeof click === "string")
      ) {
        return click === undefined ? { path } : { path, click };
      }
    }
    throw new Error(`${file}: ${JSON.stringify(entry)} is not a page`);
  });
}

function migrate(argv: string[], log: (line: string) => void): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      map: { type: "string" },
      root: { type: "string" },
      write: { type: "boolean" },
    },
  });
  if (!values.map) throw new Error("needs --map map.json");
  const root = resolve(values.root ?? ".");
  const map = parseMap(readFileSync(values.map, "utf8"));
  const files = sourceFiles(root, positionals.length ? positionals : ["src"]);
  const result = planMigration(root, files, map);
  for (const rename of result.renames) {
    log(`${rename.file}:${rename.line} ${rename.from} -> ${rename.to}`);
  }
  if (values.write) writeMigration(root, result);
  const verb = values.write ? "renamed" : "would rename";
  log(`${verb} ${result.renames.length} names in ${result.files.size} files`);
  return 0;
}

function stale(argv: string[], log: (line: string) => void): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: { root: { type: "string" } },
  });
  const root = resolve(values.root ?? ".");
  const files = sourceFiles(root, positionals.length ? positionals : ["src"]);
  const names = findStale(root, files);

  for (const { file, line, text } of names) log(`${file}:${line} ${text}`);
  log(names.length ? `FAIL ${names.length} stale names` : "PASS");
  return names.length ? 1 : 0;
}
