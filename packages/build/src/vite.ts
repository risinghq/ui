/**
 * The kit as a Vite plugin. It works on Vite 8 with Rolldown, and in Astro
 * through `vite.plugins`:
 *
 *   plugins: [ui({ theme: "console", context: "app" })]
 *
 * In dev and build, every compiled style sheet that names `data-theme` or
 * `data-context` is compiled as if <html> wore the given values, as
 * `uiVisitor` does, so the markup sets neither attribute. In a build, each
 * emitted `.css` file then loses the rules, custom properties and keyframes
 * nothing uses, and `foldConstants` inlines the tokens nothing overrides. The
 * words come from every rendered chunk, the markup of every HTML page, and the
 * `content` files when markup renders outside the bundle. The build warns when
 * a text role in a sheet falls below WCAG AA contrast (`checkContrast`), and
 * dev and build warn when a sheet sets a kit token again in `rising-tokens`
 * (`brandInTokens`). Dev
 * keeps every rule and token. A sheet imported with `?url`, `?raw` or
 * `?inline` fails the build: every sheet enters as a plain import.
 */
import { transform } from "lightningcss";
import type { Plugin } from "vite";

import { checkContrast } from "./contrast.ts";
import { foldConstants, varDefinitions, varReads } from "./fold.ts";
import { contentWords, uiVisitor } from "./index.ts";

export interface UiPluginOptions {
  /** The theme the app wears; omit for the default look. */
  theme?: string;
  /** `app` or `site`; omit for `site`. */
  context?: string;
  /**
   * Globs, against Vite's root, of files whose markup the bundle never
   * renders, such as a static generator's templates built after the sheet.
   */
  content?: string[];
}

const CSS = /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/;
// Queries that hand a sheet to a script as a URL or a string. Such a sheet
// skips the HTML Vite links and keeps rules the kit cannot see used.
const SIDE_DOOR = /[?&](?:url|raw|inline)(?=&|=|$)/;
const PINNED = /data-(?:theme|context)/;
const WORD = /[\w-]+/g;
const LICENSE = /\/\*![\s\S]*?\*\//g;
const COMMENT = /<!--[\s\S]*?-->/g;
const RAW_TEXT = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
const TAG = /<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const ATTRIBUTE =
  /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
// Attributes that hold a URL or prose, which no selector matches by word.
const PROSE = new Set([
  "action",
  "alt",
  "aria-description",
  "aria-label",
  "aria-roledescription",
  "aria-valuetext",
  "cite",
  "content",
  "formaction",
  "href",
  "placeholder",
  "poster",
  "src",
  "srcset",
  "title",
]);

/**
 * The words a page's markup can match: tag names, attribute names, attribute
 * values other than URLs and prose, and every word of an inline script or
 * style. Text between tags is skipped, so a class named like an English word
 * stays dead when only the copy says it.
 */
function markupWords(html: string): string[] {
  const words: string[] = [];
  const add = (text: string) => words.push(...(text.match(WORD) ?? []));
  const tags = html
    .replace(COMMENT, "")
    .replace(RAW_TEXT, (_, name, attributes, body) => {
      add(body);
      return `<${name}${attributes}>`;
    });
  for (const [, name, attributes] of tags.matchAll(TAG)) {
    words.push(name!.toLowerCase());
    for (const [, key, ...values] of attributes!.matchAll(ATTRIBUTE)) {
      words.push(key!.toLowerCase());
      if (!PROSE.has(key!.toLowerCase()))
        add(values.find((v) => v !== undefined) ?? "");
    }
  }
  return words;
}

// Pinning is a pure function of the options and the sheet. Astro's client and
// server environments, and every build one process runs, compile the same
// sheets, so the last result for each sheet is shared across plugin instances.
const pinnedSheets = new Map<string, { code: string; css: string }>();

function pin(
  id: string,
  code: string,
  options: UiPluginOptions,
  onBrandInTokens: (names: string[]) => void,
): string {
  const key = JSON.stringify([options.theme, options.context, id]);
  const last = pinnedSheets.get(key);
  if (last?.code === code) return last.css;
  const css = compile(
    id,
    code,
    { ...options, prune: false, onBrandInTokens },
    false,
  );
  pinnedSheets.set(key, { code, css });
  return css;
}

function compile(
  filename: string,
  code: string,
  options: Parameters<typeof uiVisitor>[0],
  minify: boolean,
): string {
  const css = transform({
    filename,
    code: Buffer.from(code),
    minify,
    visitor: uiVisitor(options),
  }).code.toString();
  return keepLicenses(code, css);
}

// Lightningcss keeps a `/*!` comment only when it opens the sheet, and Vite
// hoists the kit's `@layer` statement above a project's leading comment.
function keepLicenses(code: string, css: string): string {
  const dropped = (code.match(LICENSE) ?? []).filter((c) => !css.includes(c));
  return dropped.length ? `${dropped.join("\n")}\n${css}` : css;
}

export function ui(options: UiPluginOptions = {}): Plugin {
  const words = new Set<string>();
  const addWords = (text: string) => {
    for (const word of text.match(WORD) ?? []) words.add(word);
  };
  let minify = true;
  let root = process.cwd();
  return {
    name: "risinghq-ui",
    // The kit ships TypeScript source, so a server build must compile it, and
    // its markup must pass through transform to count as used.
    config: () => ({ ssr: { noExternal: ["@risinghq/ui"] } }),
    configResolved(config) {
      minify = config.build.cssMinify !== false;
      root = config.root;
    },
    buildStart() {
      for (const word of contentWords(options.content ?? [], root)) {
        words.add(word);
      }
    },
    // A pre load runs before Vite's CSS plugin turns the query into a module.
    load: {
      order: "pre",
      handler(id) {
        if (!CSS.test(id) || !SIDE_DOOR.test(id)) return null;
        const file = id.slice(0, id.indexOf("?"));
        this.error(
          `${file} is imported with ${id.slice(id.indexOf("?"))}. ` +
            `Import it as a plain module, \`import "./${file.split("/").pop()}"\`, ` +
            `so Vite links it in the page and the ui plugin prunes it.`,
        );
      },
    },
    // A normal-order transform runs after Vite's CSS compile and before the
    // sheet becomes a module, so it sees plain CSS.
    transform(code, id) {
      if (!CSS.test(id)) return null;
      if (!PINNED.test(code)) return null;
      const css = pin(id, code, options, (names) =>
        this.warn(
          `${id.split("?")[0]} sets ${names.join(", ")} again on :root in rising-tokens, ` +
            `so every [data-context] resets them. Declare a brand in ` +
            `@layer rising-brand { :root, [data-context] { ... } }.`,
        ),
      );
      return { code: css, map: null };
    },
    // Words come from the tree-shaken chunks, not the transformed modules: a
    // barrel import transforms a whole library whose unused parts would
    // otherwise keep their rules.
    renderChunk(code) {
      addWords(code);
      return null;
    },
    // A pre hook runs while Vite parses the page, before any generateBundle.
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        for (const word of markupWords(html)) words.add(word);
      },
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
