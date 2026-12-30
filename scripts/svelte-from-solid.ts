// Writes the Svelte parts from the Solid ones.
//
//   node scripts/svelte-from-solid.ts [NAME ...]   writes them
//   node scripts/svelte-from-solid.ts --check      fails when one is out of date
//   node scripts/svelte-from-solid.ts --tests      writes the scenes and the
//                                                  site's demos for the tests
//
// TypeScript says what each value is, so the script knows text from markup and
// our props from an element's. What it cannot translate is an error: say it
// more plainly in Solid, or write packages/svelte/src/NAME.ts by hand.
//
// It needs Node: TypeScript's synchronous API does not run under Bun.

import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

import { translate } from "./svelte-from-solid/module.ts";
import { openSolid } from "./svelte-from-solid/source.ts";

const ROOT = join(import.meta.dirname, "..");
const SVELTE = join(ROOT, "packages/svelte");
const WRITTEN = "Written by scripts/svelte-from-solid.ts from";

const isCheck = process.argv.includes("--check");
const isTests = process.argv.includes("--tests");
const asked = process.argv.slice(2).filter((word) => !word.startsWith("--"));

/** Each Solid folder, and the folder of packages/svelte that mirrors it. */
const FOLDERS = isTests
  ? [
      ["apps/site/src/solid/demos", "tests/demos"],
      ["packages/solid/tests/scenes", "tests/scenes"],
    ]
  : [["packages/solid/src", "src"]];

const headingOf = (path: string) =>
  `${WRITTEN} ${path}. Change that file and run \`bun run svelte\`.`;

const filesIn = (folder: string) =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          join(entry.parentPath, entry.name).slice(folder.length + 1),
        )
        .sort()
    : [];

const readOrEmpty = (path: string) =>
  existsSync(path) ? readFileSync(path, "utf8") : "";

const isWritten = (path: string) =>
  readOrEmpty(path).slice(0, 200).includes(WRITTEN);

function isByHand(target: string): boolean {
  const path = join(SVELTE, `${target}.ts`);
  return existsSync(path) && !isWritten(path);
}

/** Formats all files at once, as the repository does. */
function format(files: Map<string, string>): Map<string, string> {
  if (files.size === 0) return files;
  const work = mkdtempSync(join(ROOT, "packages/.svelte-parts-"));
  try {
    cpSync(join(ROOT, ".oxfmtrc.json"), join(work, ".oxfmtrc.json"));
    for (const [path, code] of files) {
      mkdirSync(dirname(join(work, path)), { recursive: true });
      writeFileSync(join(work, path), code);
    }
    execFileSync(join(ROOT, "node_modules/.bin/oxfmt"), ["."], {
      cwd: work,
      stdio: ["ignore", "ignore", "inherit"],
    });
    return new Map(
      [...files.keys()].map((path) => [
        path,
        readFileSync(join(work, path), "utf8"),
      ]),
    );
  } finally {
    rmSync(work, { recursive: true });
  }
}

const nameOf = (file: string) => file.replace(/\.tsx?$/, "");

/** The Solid modules, and where each one goes in packages/svelte. */
const modules = FOLDERS.flatMap(([from, to]) =>
  filesIn(join(ROOT, from!))
    .map((file) => ({ path: `${from}/${file}`, name: nameOf(file) }))
    .map(({ path, name }) => ({ path, name, target: `${to}/${name}` }))
    .filter(({ name, target }) =>
      asked.length ? asked.includes(name) : !isByHand(target),
    ),
);

const project = openSolid(ROOT);
const drafts = new Map<string, string>();
const refused: string[] = [];

for (const { path, target } of modules)
  try {
    const source = project.source(path, target);
    for (const [file, code] of translate(source, headingOf(path)))
      drafts.set(file, code);
  } catch (error) {
    refused.push((error as Error).message);
  }
project.close();

const written = format(drafts);
const stale = [...written].filter(
  ([path, code]) => readOrEmpty(join(SVELTE, path)) !== code,
);
const left = asked.length
  ? []
  : FOLDERS.flatMap(([, to]) =>
      filesIn(join(SVELTE, to!))
        .map((file) => `${to}/${file}`)
        .filter((path) => isWritten(join(SVELTE, path)) && !written.has(path)),
    );

if (isCheck && stale.length + left.length > 0) {
  const paths = [...stale.map(([path]) => path), ...left];
  console.error(
    `Svelte parts out of date, run \`bun run svelte\`: ${paths.join(", ")}`,
  );
  process.exitCode = 1;
}
if (!isCheck) {
  for (const [path, code] of stale) {
    mkdirSync(dirname(join(SVELTE, path)), { recursive: true });
    writeFileSync(join(SVELTE, path), code);
  }
  for (const path of refused.length ? [] : left) rmSync(join(SVELTE, path));
  console.log(`wrote ${stale.length} of ${written.size} Svelte files`);
}

if (refused.length > 0) {
  console.error(refused.join("\n"));
  process.exitCode = 1;
}
