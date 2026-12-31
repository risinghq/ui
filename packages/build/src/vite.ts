/**
 * The kit as a Vite plugin, for Vite 8 with Rolldown. An Astro site uses the
 * integration in astro.ts.
 *
 *   plugins: [ui({ theme: "console", context: "app" })]
 *
 * In dev and build it pins the theme and context (pin.ts), so the markup sets
 * neither attribute. In a build, each emitted `.css` file then loses the rules,
 * custom properties and keyframes nothing uses (prune.ts). The words come from
 * every rendered chunk, the markup of every HTML page, and the `content` files
 * when markup renders outside the bundle. The build warns when a text role in a
 * sheet falls below WCAG AA contrast. Dev keeps every rule and token.
 */
import type { Plugin } from "vite";

import { addWords, contentWords } from "./index.ts";
import {
  CSS,
  pinning,
  prePaintScripts,
  themeCheck,
  type UiPluginOptions,
} from "./pin.ts";
import { addMarkupWords, digest, pruneSheets, sheetText } from "./prune.ts";

export type { UiPluginOptions } from "./pin.ts";

export function ui(options: UiPluginOptions = {}): Plugin {
  const pins = pinning(options);
  const theme = themeCheck(options);
  const words = new Set<string>();
  const compiled = new Map<string, string>();
  // The digest of the rules this build keeps.
  let kept = "";
  let minify = true;
  let root = process.cwd();
  return {
    ...pins,
    name: "risinghq-ui",
    configResolved(config) {
      if (config.plugins.some((plugin) => plugin.name.startsWith("astro:"))) {
        throw new Error(
          `@risinghq/ui/vite cannot see what an Astro island renders. ` +
            `Use the integration: import { ui } from "@risinghq/ui/astro" and ` +
            `add ui() to \`integrations\`.`,
        );
      }
      minify = config.build.cssMinify !== false;
      root = config.root;
    },
    buildStart() {
      for (const word of contentWords(options.content ?? [], root)) {
        words.add(word);
      }
    },
    transform(code, id) {
      if (CSS.test(id)) theme.read(code);
      const pinned = pins.transform.call(this, code, id);
      if (CSS.test(id)) compiled.set(id, pinned?.code ?? code);
      return pinned;
    },
    // Vite hashes a sheet before it is pruned. Without the digest, two builds
    // that keep different rules would share a name and a long-lived cache
    // would serve the old sheet.
    outputOptions(output) {
      const pattern = output.assetFileNames;
      return {
        ...output,
        assetFileNames(asset) {
          const name =
            typeof pattern === "function"
              ? pattern(asset)
              : (pattern ?? "assets/[name]-[hash][extname]");
          return asset.names.some((file) => file.endsWith(".css"))
            ? name.replace(/\[hash[^\]]*\]/, (hash) => hash + kept)
            : name;
        },
      };
    },
    renderStart() {
      kept = "";
    },
    // Words come from the tree-shaken chunks, not the transformed modules: a
    // barrel import transforms a whole library whose unused parts would
    // otherwise keep their rules. Vite names the sheets once every chunk is
    // rendered, and the first call already lists the code of them all.
    renderChunk: {
      order: "pre",
      handler(code, _chunk, _output, { chunks }) {
        addWords(words, code);
        if (kept) return null;
        const used = new Set(words);
        for (const chunk of Object.values(chunks)) {
          for (const module of Object.values(chunk.modules)) {
            addWords(used, module.code ?? "");
          }
        }
        const sheets = [...compiled]
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([name, css]) => ({ name, css }));
        kept = digest(
          pruneSheets(sheets, { ...options, words: used, minify, warn() {} }),
        );
        return null;
      },
    },
    // A pre hook runs while Vite parses the page, before any generateBundle.
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        addMarkupWords(words, html);
        return prePaintScripts(options).map((script) => {
          addWords(words, script);
          return { tag: "script", children: script, injectTo: "head-prepend" };
        });
      },
    },
    // Vite emits the one sheet of a `cssCodeSplit: false` build in its own
    // generateBundle, after a normal-order one has run.
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        // A server bundle may leave the sheets to the browser bundle.
        if (this.environment.config.consumer === "client") theme.assert();
        const sheets = Object.values(bundle).filter(
          (file) => file.type === "asset",
        );
        const styles = sheets.filter((file) => file.fileName.endsWith(".css"));
        const pruned = pruneSheets(
          styles.map((file) => ({
            name: file.fileName,
            css: sheetText(file.source),
          })),
          { ...options, words, minify, warn: (message) => this.warn(message) },
        );
        styles.forEach((file, i) => {
          file.source = pruned[i]!;
        });
      },
    },
  };
}
