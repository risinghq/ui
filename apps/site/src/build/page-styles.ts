// Gives each built page a sheet with only the rules it can use. The site shows
// every part of the kit, so the shared sheet holds three times the rules of any
// one page, and a phone checks them all each time an element changes.
//
// It runs on the finished site, since only that names every word an island can
// put on the page. Pruning is JavaScript on one thread, so the pages are shared
// out to a pool of workers, page-styles-worker.ts.
import { globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";

import type { AstroIntegration } from "astro";

import { digest } from "../../../../packages/build/src/prune.ts";

/** A sheet a page links, by its path in the site, and what is left of it. */
export interface PageSheet {
  file: string;
  css: string;
}

export const LINKED_SHEET =
  /<link rel="stylesheet" href="\/(_astro\/[^"]+\.css)"[^>]*>/g;

/** Prunes the sheets of every page; the answers come in any order. */
async function pruneAll(
  site: string,
  pages: string[],
  onPage: (page: string, sheets: PageSheet[]) => void,
): Promise<void> {
  const waiting = [...pages];

  const runWorker = () =>
    new Promise<void>((done, fail) => {
      const worker = new Worker(
        new URL("./page-styles-worker.ts", import.meta.url),
        { workerData: { site } },
      );
      const feed = () => {
        const page = waiting.shift();
        if (page) worker.postMessage(page);
        else void worker.terminate().then(() => done());
      };
      worker.on("message", (answer: { page: string; sheets: PageSheet[] }) => {
        onPage(answer.page, answer.sheets);
        feed();
      });
      worker.on("error", fail);
      feed();
    });

  const size = Math.min(availableParallelism(), pages.length);
  await Promise.all(Array.from({ length: size }, runWorker));
}

/** Writes a pruned sheet under a name made from its rules, and returns it. */
function writeSheet(site: string, css: string): string {
  const file = `_astro/page.${digest([css])}.css`;
  writeFileSync(join(site, file), css);
  return file;
}

export function pageStyles(): AstroIntegration {
  return {
    name: "page-styles",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const site = fileURLToPath(dir);
        const pages = globSync("**/*.html", { cwd: site }).filter((page) =>
          readFileSync(join(site, page), "utf8").match(LINKED_SHEET),
        );

        const shared = new Set<string>();
        await pruneAll(site, pages, (page, sheets) => {
          const path = join(site, page);
          let html = readFileSync(path, "utf8");
          for (const { file, css } of sheets) {
            shared.add(file);
            html = html.replaceAll(file, writeSheet(site, css));
          }
          writeFileSync(path, html);
        });

        for (const file of shared) rmSync(join(site, file));
        logger.info(`pruned the styles of ${pages.length} pages`);
      },
    },
  };
}
