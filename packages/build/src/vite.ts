/**
 * The kit as a Vite plugin. It works on Vite 8 with Rolldown, and in Astro
 * through `vite.plugins`:
 *
 *   plugins: [ui({ theme: "dusk", context: "app" })]
 *
 * In dev and build, every compiled style sheet that names `data-theme` or
 * `data-context` is compiled as if <html> wore the given values, as
 * `uiVisitor` does, so the markup sets neither attribute. In a build, each
 * emitted `.css` file then loses the rules, custom properties and keyframes
 * nothing uses, and `foldConstants` inlines the tokens nothing overrides. The
 * words come from every module and HTML page the build transformed, so no
 * content globs are needed. The build warns when a text role in a sheet falls
 * below WCAG AA contrast (`checkContrast`). Dev keeps every rule and token.
 */
import { transform } from "lightningcss";
import type { Plugin } from "vite";

import { checkContrast } from "./contrast.ts";
import { foldConstants, varDefinitions, varReads } from "./fold.ts";
import { uiVisitor } from "./index.ts";

export interface UiPluginOptions {
  /** The theme the app wears; omit for the default look. */
  theme?: string;
  /** `app` or `site`; omit for `site`. */
  context?: string;
}

const CSS = /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/;
const NOT_A_SHEET = /[?&](?:raw|url|worker|sharedworker)\b/;
const PINNED = /data-(?:theme|context)/;
const WORD = /[\w-]+/g;

function compile(
  filename: string,
  code: string,
  options: Parameters<typeof uiVisitor>[0],
  minify: boolean,
): string {
  return transform({
    filename,
    code: Buffer.from(code),
    minify,
    visitor: uiVisitor(options),
  }).code.toString();
}

export function ui(options: UiPluginOptions = {}): Plugin {
  const words = new Set<string>();
  const addWords = (text: string) => {
    for (const word of text.match(WORD) ?? []) words.add(word);
  };
  let minify = true;
  return {
    name: "risinghq-ui",
    // The kit ships TypeScript source, so a server build must compile it, and
    // its markup must pass through transform to count as used.
    config: () => ({ ssr: { noExternal: ["@risinghq/ui"] } }),
    configResolved(config) {
      minify = config.build.cssMinify !== false;
    },
    // A normal-order transform runs after Vite's CSS compile and before the
    // sheet becomes a module, so it sees plain CSS.
    transform(code, id) {
      if (NOT_A_SHEET.test(id)) return null;
      if (!CSS.test(id)) {
        addWords(code);
        return null;
      }
      if (!PINNED.test(code)) return null;
      const css = compile(id, code, { ...options, prune: false }, false);
      return { code: css, map: null };
    },
    transformIndexHtml(html) {
      addWords(html);
    },
    generateBundle(_, bundle) {
      const sheets = Object.values(bundle).filter(
        (file) => file.type === "asset" && file.fileName.endsWith(".css"),
      );
      const text = (source: string | Uint8Array) =>
        typeof source === "string" ? source : new TextDecoder().decode(source);
      const sources = sheets.map((sheet) =>
        sheet.type === "asset" ? text(sheet.source) : "",
      );
      const reads = sources.map(varReads);
      const sets = sources.map(varDefinitions);
      sheets.forEach((sheet, i) => {
        if (sheet.type !== "asset") return;
        // A custom property another sheet reads stays. One another sheet sets
        // also stays a var(), so that setting still reaches this sheet.
        const used = new Set(words);
        const keep = new Set(words);
        for (let j = 0; j < sources.length; j++) {
          if (j === i) continue;
          for (const name of reads[j]!) {
            used.add(name);
            keep.add(name);
          }
          for (const name of sets[j]!) keep.add(name);
        }
        const css = compile(
          sheet.fileName,
          sources[i]!,
          { ...options, words: used },
          minify,
        );
        for (const f of checkContrast(css)) {
          this.warn(
            `${sheet.fileName}: ${f.fg} on ${f.bg} is ${f.ratio.toFixed(2)}:1 in ${f.scheme}, below ${f.min}:1`,
          );
        }
        sheet.source = minify ? foldConstants(css, { keep }) : css;
      });
    },
  };
}
