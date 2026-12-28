// Prunes the sheets of one built page at a time, for page-styles.ts. Node runs
// this file from source.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path/posix";
import { parentPort, workerData } from "node:worker_threads";

import { transform } from "lightningcss";

import { varReads } from "../../../../packages/build/src/fold.ts";
import { addWords, uiVisitor } from "../../../../packages/build/src/index.ts";
import { addMarkupWords } from "../../../../packages/build/src/prune.ts";
import { LINKED_SHEET, type PageSheet } from "./page-styles.ts";

const { site } = workerData as { site: string };

/** The path of a script in an attribute, an import or a list of chunks. */
const SCRIPT = /["'`]((?:\.{1,2}\/|\/?_astro\/)[^"'`\s]+\.js)["'`]/g;

const files = new Map<string, string>();

function read(file: string): string {
  let text = files.get(file);
  if (text === undefined) {
    text = readFileSync(join(site, file), "utf8");
    files.set(file, text);
  }
  return text;
}

/** Every script a page can load, now or on demand. */
function scriptsOf(html: string): Set<string> {
  const found = new Set<string>();
  const visit = (text: string, folder: string) => {
    for (const [, path] of text.matchAll(SCRIPT)) {
      const file = path!.startsWith(".")
        ? join(folder, path!)
        : path!.replace(/^\//, "");
      if (found.has(file)) continue;
      found.add(file);
      visit(read(file), dirname(file));
    }
  };
  visit(html, "");
  return found;
}

function pruneSheet(file: string, words: ReadonlySet<string>): PageSheet {
  const { code } = transform({
    filename: file,
    code: Buffer.from(read(file)),
    minify: true,
    // The reader changes the theme and the size context on every page.
    visitor: uiVisitor({ theme: false, context: false, words }),
  });
  return { file, css: code.toString() };
}

function prunePage(page: string): PageSheet[] {
  const html = readFileSync(join(site, page), "utf8");
  const words = new Set<string>();
  addMarkupWords(words, html);
  for (const file of scriptsOf(html)) addWords(words, read(file));

  const sheets = [...html.matchAll(LINKED_SHEET)].map(([, file]) => file!);
  return sheets.map((file) => {
    // A custom property that another sheet of the page reads stays.
    const used = new Set(words);
    for (const other of sheets)
      if (other !== file)
        for (const name of varReads(read(other))) used.add(name);
    return pruneSheet(file, used);
  });
}

parentPort!.on("message", (page: string) => {
  parentPort!.postMessage({ page, sheets: prunePage(page) });
});
