/**
 * The kit as an Astro integration:
 *
 *   integrations: [solid(), ui({ theme: "console" })]
 *
 * It pins the theme and context as the Vite plugin does, and prunes once Astro
 * has written the site. Astro emits a page's sheet from its server build, which
 * runs before the client build and drops event handlers and effects, so only
 * the finished site names every word an island can put on the page.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";
import type { Plugin } from "vite";

import { contentWords } from "./index.ts";
import { pinning, type UiPluginOptions } from "./pin.ts";
import {
  addMarkupWords,
  addWords,
  pruneSheets,
  RAW_TEXT,
  sheetText,
} from "./prune.ts";

export type { UiPluginOptions } from "./pin.ts";

// Vite marks a sheet while it bundles and may remove the mark afterwards.
const VITE_MARK = /\/\*\$vite\$:\d+\*\//g;
const sheetKey = (css: string) => css.replace(VITE_MARK, "").trim();

export function ui(options: UiPluginOptions = {}): AstroIntegration {
  const words = new Set<string>();
  // What Vite emits, by file name and by text. Any other .css file or <style>
  // came from public/ or `is:inline`, and stays as it is.
  const names = new Set<string>();
  const texts = new Set<string>();
  let minify = true;
  let hashesStyles = false;
  let root = process.cwd();

  const collect: Plugin = {
    name: "risinghq-ui-collect",
    apply: "build",
    configResolved(config) {
      minify = config.build.cssMinify !== false;
      root = config.root;
    },
    // Pages rendered on demand leave no HTML behind, only their server code.
    renderChunk(code) {
      if (this.environment.name === "ssr") addWords(words, code);
      return null;
    },
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        names.add(file.fileName);
        texts.add(sheetKey(sheetText(file.source)));
      }
    },
  };

  return {
    name: "@risinghq/ui",
    hooks: {
      "astro:config:setup": ({ updateConfig }) => {
        updateConfig({ vite: { plugins: [pinning(options), collect] } });
      },
      "astro:config:done": ({ config }) => {
        // A content security policy lists the hash of each inline style.
        hashesStyles = !!config.security.csp;
      },
      "astro:build:done": ({ dir, logger }) => {
        for (const word of contentWords(options.content ?? [], root))
          words.add(word);
        const site = fileURLToPath(dir);
        const isSheet = (tag: string, body: string) =>
          !hashesStyles &&
          tag.toLowerCase() === "style" &&
          texts.has(sheetKey(body));

        // The sheets to prune, each text once with the first place that holds it.
        const sheets = new Map<string, string>();
        const files: string[] = [];
        const pages: string[] = [];
        for (const file of readdirSync(site, {
          recursive: true,
          encoding: "utf8",
        })) {
          const path = join(site, file);
          if (/\.m?js$/.test(file)) {
            addWords(words, readFileSync(path, "utf8"));
          } else if (names.has(file.replaceAll("\\", "/"))) {
            files.push(path);
            sheets.set(readFileSync(path, "utf8"), file);
          } else if (file.endsWith(".html")) {
            const html = readFileSync(path, "utf8");
            const markup = html.replace(RAW_TEXT, (element, tag, _, body) => {
              if (!isSheet(tag, body)) return element;
              if (!sheets.has(body)) sheets.set(body, `<style> in ${file}`);
              if (pages.at(-1) !== path) pages.push(path);
              return "";
            });
            addMarkupWords(words, markup);
          }
        }

        const sources = [...sheets].map(([css, name]) => ({ name, css }));
        const pruned = pruneSheets(sources, {
          ...options,
          words,
          minify,
          warn: (message) => logger.warn(message),
        });
        const result = new Map(sources.map(({ css }, i) => [css, pruned[i]!]));

        for (const path of files) {
          writeFileSync(path, result.get(readFileSync(path, "utf8"))!);
        }
        for (const path of pages) {
          const html = readFileSync(path, "utf8");
          writeFileSync(
            path,
            html.replace(RAW_TEXT, (element, tag, attributes, body) =>
              isSheet(tag, body)
                ? `<${tag}${attributes}>${result.get(body)}</${tag}>`
                : element,
            ),
          );
        }
      },
    },
  };
}
