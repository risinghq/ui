// What a page's examples and demo add to an app's CSS: the gzipped sheet the
// kit's Vite plugin emits for an app of that markup, less the sheet it emits
// for an app with none.
//
// Each page is its own build, because tree-shaking decides which kit rules
// survive and it differs per app. The builds run in a pool of worker threads,
// cost-worker.ts, since they spend their time in JavaScript on one thread.
import { existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";

import { root } from "astro:config/server";

import { ENTRIES, type Entry } from "./nav.ts";

const SITE = fileURLToPath(root);
const EXAMPLE = /<Example\s+name="([^"]+)"/g;
const LIVE = /<Live\s+name="([^"]+)"/g;
/** The sheets an app imports itself: the theme and the page sheets. */
const BASE = [
  "theme.css",
  ...["layout", "form", "shell", "motion", "scroll"].map(
    (name) => `theme/${name}.css`,
  ),
]
  .map((sheet) => `import "@risinghq/ui/${sheet}";\n`)
  .join("");
/** Markup written by hand brings no sheets of its own. */
const MARKUP = `import "@risinghq/ui/theme/components.css";\n`;

/** The modules a page shows: its example files and its demos. */
function sources(e: Entry): string[] {
  const mdx = readFileSync(`${SITE}docs/${e.source}.mdx`, "utf8");
  const found = [...mdx.matchAll(EXAMPLE)].map(([, name]) => {
    const fragment = `${SITE}examples/${name}.html`;
    return existsSync(fragment)
      ? `${fragment}?raw`
      : `${SITE}examples/${name}/app.tsx`;
  });
  for (const [, name] of mdx.matchAll(LIVE))
    found.push(`${SITE}src/solid/demos/${name}.tsx`);
  const demo = `${SITE}src/solid/demos/${basename(e.source)}.tsx`;
  if (existsSync(demo)) found.push(demo);
  return found;
}

/** An entry that imports the theme and `modules`, and keeps every export. */
function entryCode(modules: string[]): string {
  const imports = modules.map(
    (m, i) => `import * as m${i} from ${JSON.stringify(m)};\n`,
  );
  const keep = modules.map((_, i) => `m${i}`).join(", ");
  const base = modules.some((m) => m.endsWith("?raw")) ? BASE + MARKUP : BASE;
  return `${base}${imports.join("")}globalThis.__cost = [${keep}];\n`;
}

/** Runs every entry's build on a pool of workers; resolves each to its bytes. */
function buildAll(codes: string[]): Promise<number>[] {
  const settle: Array<[(n: number) => void, (e: unknown) => void]> = [];
  const results = codes.map(
    (_, id) => new Promise<number>((ok, fail) => (settle[id] = [ok, fail])),
  );
  let next = 0;
  const size = Math.min(availableParallelism(), codes.length);
  for (let i = 0; i < size; i++) {
    const worker = new Worker(`${SITE}src/shell/cost-worker.ts`, {
      workerData: { root: SITE },
    });
    let current = -1;
    const feed = () => {
      if (next < codes.length) {
        current = next++;
        worker.postMessage({ id: current, code: codes[current] });
      } else void worker.terminate();
    };
    worker.on(
      "message",
      (m: { id: number; bytes?: number; error?: string }) => {
        const [ok, fail] = settle[m.id]!;
        if (m.error === undefined) ok(m.bytes!);
        else fail(new Error(`page cost build failed: ${m.error}`));
        feed();
      },
    );
    worker.on("error", (error) => settle[current]?.[1](error));
    feed();
  }
  return results;
}

let measured: Map<Entry, Promise<number>> | undefined;

/** Starts every page's build; the first page asked for is built first. */
function measure(first: Entry): Map<Entry, Promise<number>> {
  const pages = [first, ...ENTRIES.filter((e) => e !== first)]
    .map((e) => [e, sources(e)] as const)
    .filter(([, modules]) => modules.length);
  const [floor, ...bytes] = buildAll([
    entryCode([]),
    ...pages.map(([, modules]) => entryCode(modules)),
  ]);
  return new Map(
    pages.map(([e], i) => [
      e,
      Promise.all([bytes[i]!, floor!]).then(([b, f]) => Math.max(0, b - f)),
    ]),
  );
}

/** The CSS bytes, gzipped, a page's markup adds; undefined when it shows none. */
export async function cost(e: Entry): Promise<number | undefined> {
  measured ??= measure(e);
  return measured.get(e);
}

export const kilobytes = (bytes: number) =>
  bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(1)} kB`;
