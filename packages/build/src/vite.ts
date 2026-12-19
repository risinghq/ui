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

import { contentWords } from "./index.ts";
import { pinning, type UiPluginOptions } from "./pin.ts";
import { addMarkupWords, addWords, pruneSheets, sheetText } from "./prune.ts";

export type { UiPluginOptions } from "./pin.ts";

export function ui(options: UiPluginOptions = {}): Plugin {
  const words = new Set<string>();
  let minify = true;
  let root = process.cwd();
  return {
    ...pinning(options),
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
    // Words come from the tree-shaken chunks, not the transformed modules: a
    // barrel import transforms a whole library whose unused parts would
    // otherwise keep their rules.
    renderChunk(code) {
      addWords(words, code);
      return null;
    },
    // A pre hook runs while Vite parses the page, before any generateBundle.
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        addMarkupWords(words, html);
      },
    },
    generateBundle(_, bundle) {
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
  };
}
