/**
 * Pins the theme and context: every compiled style sheet that names
 * `data-theme` or `data-context` is compiled as if <html> wore the given
 * values, as `uiVisitor` does. It warns when a sheet sets a kit token again in
 * `rising-tokens` (`brandInTokens`). A sheet imported with `?url`, `?raw` or
 * `?inline` fails the build: every sheet enters as a plain import. Dev accepts
 * them, since it prunes nothing.
 */
import type { Plugin } from "vite";

import { INTRO_SCRIPT } from "../../theme/src/intro.ts";
import { ON_VIEW_SCRIPT } from "../../theme/src/on-view.ts";
import { prefsPrePaint } from "../../theme/src/prefs.ts";
import { compileMapped, type Mapped } from "./compile-mapped.ts";
import { uiVisitor } from "./index.ts";

export interface UiPluginOptions {
  /** The theme the app wears; omit for the default look. */
  theme?: string;
  /**
   * `app` or `site`; omit for `site`. `false` keeps every context's rules, for
   * a site whose pages set data-context themselves, such as an app beside its
   * marketing pages.
   */
  context?: string | false;
  /**
   * Globs, against Vite's root, of files whose markup the bundle never
   * renders, such as a static generator's templates built after the sheet.
   */
  content?: string[];
  /**
   * Restores the light or dark scheme a visitor chose with `SchemeToggle`
   * before the first paint, through an inline script in every page.
   */
  prefs?: boolean;
  /**
   * Plays the entrances inside `[data-intro]` on a reader's first visit to a
   * page in a session only, through an inline script in every page.
   */
  intro?: boolean;
  /**
   * Holds each entrance marked `data-onview` until it scrolls into view,
   * through an inline script in every page.
   */
  onView?: boolean;
}

export const SCHEME_SCRIPT = prefsPrePaint({ theme: false, context: false });

/** The inline scripts a page runs before its first paint, by the options. */
export function prePaintScripts(options: UiPluginOptions): string[] {
  return [
    ...(options.prefs ? [SCHEME_SCRIPT] : []),
    ...(options.intro ? [INTRO_SCRIPT] : []),
    ...(options.onView ? [ON_VIEW_SCRIPT] : []),
  ];
}

export const CSS =
  /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/;
// Queries that hand a sheet to a script as a URL or a string. Such a sheet
// skips the HTML Vite links and keeps rules the kit cannot see used.
const SIDE_DOOR = /[?&](?:url|raw|inline)(?=&|=|$)/;
const THEME_RULE = /\[data-theme=["']?([\w-]+)/g;
const PINNED = /data-(?:theme|context)/;

// Pinning is a pure function of the options and the sheet. Astro's client and
// server environments, and every build one process runs, compile the same
// sheets, so the last result for each sheet is shared across plugin instances.
// It carries its source map: without one, a browser and every tool that reads a
// rule in dev lose the file and line that wrote it.
const pinnedSheets = new Map<string, { source: string; pinned: Mapped }>();

function pin(
  id: string,
  source: string,
  options: UiPluginOptions,
  onBrandInTokens: (names: string[]) => void,
): Mapped {
  const key = JSON.stringify([options.theme, options.context, id]);
  const last = pinnedSheets.get(key);
  if (last?.source === source) return last.pinned;
  const pinned = compileMapped(
    id,
    source,
    uiVisitor({ ...options, prune: false, onBrandInTokens }),
  );
  pinnedSheets.set(key, { source, pinned });
  return pinned;
}

/**
 * Fails a build whose `theme` no compiled sheet defines. Without its sheet the
 * page would keep the default look and nothing would say why.
 */
export function themeCheck({ theme }: UiPluginOptions) {
  let defined = theme === undefined;
  return {
    read(css: string) {
      defined ||= [...css.matchAll(THEME_RULE)].some(
        ([, name]) => name === theme,
      );
    },
    assert() {
      if (defined) return;
      throw new Error(
        `The ui plugin has theme: "${theme}", and no style sheet defines it. ` +
          `For a brand of the kit, add ` +
          `@import "@risinghq/ui/theme/brands/${theme}.css" after the theme.`,
      );
    },
  };
}

export function pinning(options: UiPluginOptions) {
  return {
    name: "risinghq-ui-pin",
    // The kit ships TypeScript source and ui-sdk's Solid parts ship JSX, so a
    // server build compiles both. Node cannot load either.
    // The dev server cannot bundle that JSX ahead, so it serves the parts file by
    // file. A bundled core beside them would be a second copy, and a store made
    // in one copy is unknown to the other.
    config: () => ({
      ssr: { noExternal: ["@risinghq/ui", "@ui-sdk/solid"] },
      optimizeDeps: { exclude: ["@ui-sdk/core"] },
    }),
    // A pre load runs before Vite's CSS plugin turns the query into a module.
    // Only a build prunes. Dev keeps every rule, and Solid's dev styles import
    // the app sheet with `?inline`, so dev must accept it.
    load: {
      order: "pre",
      handler(id) {
        if (this.environment.mode !== "build") return null;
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
      return pin(id, code, options, (names) =>
        this.warn(
          `${id.split("?")[0]} sets ${names.join(", ")} again on :root in rising-tokens, ` +
            `so every [data-context] resets them. Declare a brand in ` +
            `@layer rising-brand { :root, [data-context] { ... } }.`,
        ),
      );
    },
  } satisfies Plugin;
}
