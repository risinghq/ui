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
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";
import type { Plugin } from "vite";

import { addWords, contentWords } from "./index.ts";
import {
  CSS,
  pinning,
  prePaintScripts,
  themeCheck,
  type UiPluginOptions,
} from "./pin.ts";
import {
  addMarkupWords,
  digest,
  pruneSheets,
  RAW_TEXT,
  sheetText,
} from "./prune.ts";

export type { UiPluginOptions } from "./pin.ts";

// Vite marks a sheet while it bundles and may remove the mark afterwards.
const VITE_MARK = /\/\*\$vite\$:\d+\*\//g;
const sheetKey = (css: string) => css.replaceAll(VITE_MARK, "").trim();

/** The files under a folder, by their path from it with forward slashes. */
const filesIn = (folder: string) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" }).map((file) =>
    file.replaceAll("\\", "/"),
  );

/**
 * Adds a digest of its rules to the name of each hashed sheet. Vite hashed it
 * before pruning, so two builds that keep different rules would share a name,
 * and a host caches hashed files for good.
 */
function renameSheets(
  site: string,
  server: string,
  sheets: ReadonlyMap<string, string>,
): void {
  if (sheets.size === 0) return;
  const read = (folder: string, type: RegExp) =>
    filesIn(folder)
      .filter((file) => type.test(file))
      .map((file) => {
        const path = join(folder, file);
        return { path, text: readFileSync(path, "utf8") };
      });
  const scripts = read(site, /\.m?js$/);
  const onDemand = existsSync(server) ? read(server, /\.m?js$/) : [];
  const sources = [...read(site, /\.html$/), ...onDemand];

  for (const [file, css] of sheets) {
    const name = basename(file);
    const next = name.replace(/\.css$/, `-${digest([css])}.css`);
    writeFileSync(join(site, dirname(file), next), css);
    for (const source of sources) {
      source.text = source.text.replaceAll(name, next);
    }
    // An injected script can load a sheet by its old name, and an adapter may
    // have packaged the server code before this hook ran.
    if (onDemand.length === 0 && !scripts.some((s) => s.text.includes(name))) {
      rmSync(join(site, file));
    }
  }
  for (const { path, text } of sources) writeFileSync(path, text);
}

export function ui(options: UiPluginOptions = {}): AstroIntegration {
  const theme = themeCheck(options);
  const words = new Set<string>();
  // What Vite emits, by file name and by text. Any other .css file or <style>
  // came from public/ or `is:inline`, and stays as it is.
  const names = new Set<string>();
  const texts = new Set<string>();
  // The sheets whose names carry a hash.
  const hashed = new Set<string>();
  let server = "";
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
    transform(code, id) {
      if (CSS.test(id)) theme.read(code);
      return null;
    },
    // Pages rendered on demand leave no HTML behind, only their server code.
    renderChunk(code) {
      if (this.environment.name === "ssr") addWords(words, code);
      return null;
    },
    generateBundle(output, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        names.add(file.fileName);
        texts.add(sheetKey(sheetText(file.source)));
        const pattern =
          typeof output.assetFileNames === "function"
            ? output.assetFileNames({
                ...file,
                name: file.names[0],
                originalFileName: file.originalFileNames[0],
              })
            : output.assetFileNames;
        if (pattern.includes("[hash")) hashed.add(file.fileName);
      }
    },
  };

  return {
    name: "@risinghq/ui",
    hooks: {
      "astro:config:setup": ({ injectScript, updateConfig }) => {
        // Pinning takes the theme out of a sheet, so collect reads it first.
        updateConfig({ vite: { plugins: [collect, pinning(options)] } });
        for (const script of prePaintScripts(options)) {
          addWords(words, script);
          injectScript("head-inline", script);
        }
      },
      "astro:config:done": ({ config }) => {
        // A content security policy lists the hash of each inline style.
        hashesStyles = !!config.security.csp;
        server = fileURLToPath(config.build.server);
      },
      "astro:build:done": ({ dir, logger }) => {
        theme.assert();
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
        for (const file of filesIn(site)) {
          const path = join(site, file);
          if (/\.m?js$/.test(file)) {
            addWords(words, readFileSync(path, "utf8"));
          } else if (names.has(file)) {
            files.push(file);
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

        const written = new Map<string, string>();
        for (const file of files) {
          const path = join(site, file);
          const css = result.get(readFileSync(path, "utf8"))!;
          writeFileSync(path, css);
          if (hashed.has(file)) written.set(file, css);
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
        renameSheets(site, server, written);
      },
    },
  };
}
