// Writes the Vue parts that have no source of their own from the Solid ones.
//
//   bun scripts/vue-from-solid.ts [name ...]   writes them
//   bun scripts/vue-from-solid.ts --check      fails when one is out of date
//
// A Solid part and a Vue setup both run once and read state through functions,
// so only the markup and a few calls differ. What the script cannot translate
// is an error: write that part by hand, or say it more plainly in Solid.

import { execFile } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { promisify } from "node:util";

import { translate } from "./vue-from-solid/translate.ts";

const ROOT = join(import.meta.dirname, "..");
const OXFMT = join(ROOT, "node_modules/.bin/oxfmt");

const sourceOf = (name: string) => join(ROOT, `packages/solid/src/${name}.tsx`);
const targetOf = (name: string) => join(ROOT, `packages/vue/src/${name}.ts`);

const heading = (name: string) =>
  `// Written by scripts/vue-from-solid.ts from packages/solid/src/${name}.tsx.\n// Change that file and run \`bun run vue\`.\n\n`;

/** Formatted as the file it becomes. */
async function format(code: string, name: string): Promise<string> {
  const run = promisify(execFile)(OXFMT, ["--stdin-filepath", targetOf(name)], {
    cwd: ROOT,
  });
  run.child.stdin!.end(code);
  return (await run).stdout;
}

const solid = (name: string) => readFileSync(sourceOf(name), "utf8");

const moduleOf = (from: string) =>
  from
    .replace("@ui-sdk/solid/", "@ui-sdk/vue/")
    // A generated field frames an @ui-sdk control, which needs its Field.
    .replace("./field.tsx", "./sdk-frame.ts")
    .replace(/^(\..*)\.tsx$/, "$1.ts");

async function generate(name: string): Promise<string> {
  const helpers = name.includes("/") ? ".." : ".";
  const code = translate(solid(name), name, {
    sourceOf: solid,
    moduleOf,
    helpers,
  });
  return format(heading(name) + code, name);
}

const readOrEmpty = (path: string) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
};

const solidParts = () =>
  readdirSync(join(ROOT, "packages/solid/src"), { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.slice(0, -".tsx".length))
    .sort();

const isInReact = (name: string) =>
  existsSync(join(ROOT, `packages/react/src/${name}.tsx`));

function isWrittenByHand(name: string): boolean {
  const current = readOrEmpty(targetOf(name));
  return current !== "" && !current.startsWith(heading(name));
}

const isCheck = process.argv.includes("--check");
const asked = process.argv.slice(2).filter((word) => !word.startsWith("--"));
const names: string[] = asked.length
  ? asked
  : solidParts().filter((name) => isInReact(name) && !isWrittenByHand(name));

const modules = new Map<string, string>();
const refused: string[] = [];

await Promise.all(
  names.map((name) =>
    generate(name).then(
      (code) => modules.set(name, code),
      (error: Error) => refused.push(error.message),
    ),
  ),
);

const stale = [...modules].filter(
  ([name, code]) => readOrEmpty(targetOf(name)) !== code,
);

if (isCheck && stale.length > 0) {
  console.error(
    `Vue parts out of date, run \`bun run vue\`: ${stale.map(([name]) => name).join(", ")}`,
  );
  process.exitCode = 1;
}
if (!isCheck)
  for (const [name, code] of stale) {
    mkdirSync(dirname(targetOf(name)), { recursive: true });
    writeFileSync(targetOf(name), code);
    console.log(`wrote packages/vue/src/${name}.ts`);
  }

if (refused.length > 0) {
  console.error(refused.join("\n"));
  process.exitCode = 1;
}
