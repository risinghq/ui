// Fails when a module or an app renders a part and imports no sheet that paints
// it. An app gets only the sheets its parts import, so a missing one shows as a
// bare part there, while the docs site, which has them all, looks right.
//
// Also fails when a sheet with layers does not open with the order of them all.
// Pages load sheets in any order, and the first one to name a layer ranks it.
//
// Also fails on a rule with both `animation` and `animation-timeline`: the CSS
// minifier folds them into one value, which browsers drop.

import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const MODULES = "packages/{solid,react,vue}/src/*.{ts,tsx}";
const SHEETS = "packages/theme/src/{,brands/}*.css";
const ORDER =
  "@layer theme, ui-sdk, rising-tokens, rising-brand, base, rising-base, rising-sdk, rising-layout, rising-components, components, utilities;";

/** What a theme imports itself, so no part has to. */
const THEME = ["tokens", "base", "scheme", "visually-hidden"];

const SLOT = /\[data-slot="([\w-]+)"\]/g;
const LITERAL = /data-slot"?\s*[=:]\s*\{?"([\w-]+)"/g;
const HEADLESS = /import \{([^}]*)\} from "@ui-sdk\/\w+\/[\w-]+"/g;
const SHEET = /import "@risinghq\/ui\/theme\/([\w-]+)\.css"/g;
const LOCAL = /from "(\.[^"]+)"/g;
const KIT = /from "@risinghq\/ui\/((?:solid|react|vue|svelte)\/[\w-]+)"/g;
const IMPORTED = /@import "(?:@risinghq\/ui\/theme|\.)\/([\w-]+)\.css"/g;

const FOLDED =
  /[\s;{]animation:[^{}]*animation-timeline:|animation-timeline:[^{}]*[\s;]animation:/;

const groups = (text: string, pattern: RegExp) =>
  [...text.matchAll(pattern)].map((match) => match[1]!);

/** The selectors of a sheet's outermost style rules. */
function outerSelectors(css: string): string[] {
  const selectors: string[] = [];
  const open: boolean[] = [];
  let start = 0;

  for (let at = 0; at < css.length; at++) {
    const char = css[at];
    if (char === ";") start = at + 1;
    if (char === "}") {
      open.pop();
      start = at + 1;
    }
    if (char === "{") {
      const prelude = css.slice(start, at).trim();
      const isStyle = !prelude.startsWith("@");
      if (isStyle && !open.includes(true)) selectors.push(prelude);
      open.push(isStyle);
      start = at + 1;
    }
  }
  return selectors;
}

/** The part of a selector after its last combinator: the element it styles. */
function subject(selector: string): string {
  let depth = 0;
  let start = 0;
  for (let at = 0; at < selector.length; at++) {
    if (selector[at] === "(") depth++;
    if (selector[at] === ")") depth--;
    if (depth === 0 && /[\s>+~]/.test(selector[at]!)) start = at + 1;
  }
  return selector.slice(start);
}

/** The sheets that paint each slot. */
function homes(): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  for (const path of globSync("packages/theme/src/*.css", { cwd: ROOT })) {
    const css = readFileSync(join(ROOT, path), "utf8");
    const plain = css.replaceAll(/\/\*[\s\S]*?\*\//g, "");

    for (const selector of outerSelectors(plain)) {
      for (const slot of groups(subject(selector), SLOT)) {
        const sheets = found.get(slot) ?? new Set();
        found.set(slot, sheets.add(basename(path, ".css")));
      }
    }
  }
  return found;
}

const kebab = (name: string) =>
  name.replaceAll(/(?<=[a-z0-9])(?=[A-Z])/g, "-").toLowerCase();

/** The slots a module renders: its own, and those of the headless parts. */
function slotsOf(source: string): string[] {
  const headless = groups(source, HEADLESS)
    .flatMap((names) => names.split(","))
    .map((name) => name.trim().split(" as ")[0]!)
    .filter((name) => /^[A-Z]/.test(name))
    .map(kebab);
  return [...groups(source, LITERAL), ...headless];
}

/** Every sheet that loads with a module, through the modules it imports. */
function sheetsOf(path: string, seen = new Set<string>()): Set<string> {
  if (seen.has(path) || !existsSync(path)) return new Set();
  seen.add(path);

  const source = readFileSync(path, "utf8");
  const local = groups(source, LOCAL).map((from) => join(dirname(path), from));
  return new Set([
    ...groups(source, SHEET),
    ...local.flatMap((file) => [...sheetsOf(file, seen)]),
  ]);
}

/** The sheets an app loads: those its own sheets import, and its parts'. */
function sheetsOfApp(files: string[]): Set<string> {
  const loaded = new Set(THEME);
  for (const path of files) {
    const source = readFileSync(path, "utf8");
    const imported = groups(source, IMPORTED);
    if (imported.includes("components")) imported.push(...LIST);
    const modules = groups(source, KIT).flatMap((name) => {
      // A Svelte part has the sheets of the Solid one it is written from.
      const file = `packages/${name.replace("svelte/", "solid/").replace("/", "/src/")}`;
      return [`${file}.tsx`, `${file}.ts`].map((at) => join(ROOT, at));
    });
    for (const name of [
      ...imported,
      ...modules.flatMap((at) => [...sheetsOf(at)]),
    ])
      loaded.add(name);
  }
  return loaded;
}

/** Every sheet of the kit, for markup written by hand. */
const LIST = groups(
  readFileSync(join(ROOT, "packages/theme/src/components.css"), "utf8"),
  IMPORTED,
);

const painted = homes();
const faults: string[] = [];

function check(name: string, sources: string[], loaded: Set<string>) {
  for (const slot of new Set(sources.flatMap(slotsOf))) {
    const sheets = [...(painted.get(slot) ?? [])];
    if (sheets.length === 0 || sheets.some((sheet) => loaded.has(sheet)))
      continue;
    faults.push(`${name}: ${slot} is painted by ${sheets.join(", ")}`);
  }
}

for (const file of globSync(SHEETS, { cwd: ROOT }).toSorted()) {
  const css = readFileSync(join(ROOT, file), "utf8");
  const first = css.match(/^@layer .*$/m)?.[0];
  if (first && first !== ORDER) faults.push(`${file}: opens without ${ORDER}`);
  if (FOLDED.test(css))
    faults.push(`${file}: animation beside animation-timeline, use longhands`);
}

for (const file of globSync(MODULES, { cwd: ROOT }).toSorted()) {
  const path = join(ROOT, file);
  const loaded = new Set([...THEME, ...sheetsOf(path)]);
  check(file, [readFileSync(path, "utf8")], loaded);
}

for (const app of globSync("apps/*", { cwd: ROOT }).toSorted()) {
  const files = globSync(
    `${app}/{src,examples}/**/*.{ts,tsx,svelte,astro,css}`,
    {
      cwd: ROOT,
    },
  ).map((file) => join(ROOT, file));
  const markup = files.filter((file) => !file.endsWith(".css"));
  check(
    app,
    markup.map((file) => readFileSync(file, "utf8")),
    sheetsOfApp(files),
  );
}

if (faults.length > 0) {
  console.error("Sheets missing, or out of order:");
  for (const fault of faults) console.error(`  ${fault}`);
  process.exit(1);
}
console.log("part-sheets: every part has its sheet, and every sheet the order");
