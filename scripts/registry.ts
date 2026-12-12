// Builds the registry served at ui.rising.sh/r: one shadcn registry item for
// the theme, per scene, per adapter and per scene in each framework. An item carries its
// files' source, so a project copies the code and owns it from then on.

import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = "https://ui.rising.sh";
const ROOT = join(import.meta.dirname, "..");

/** Where the copied files land, under the project's lib alias. */
const BASE = "@lib/risinghq";

export type Item = {
  name: string;
  title: string;
  description: string;
  /** Items this one needs, by name. */
  needs: string[];
  /** npm packages the project installs with it. */
  deps?: string[];
  /** Repository paths. */
  files: string[];
};

const FRAMEWORKS = {
  react: { title: "React", files: ["packages/react/src/index.tsx"] },
  solid: { title: "Solid", files: ["packages/solid/src/index.tsx"] },
  svelte: {
    title: "Svelte",
    files: [
      "packages/svelte/src/index.ts",
      "packages/svelte/src/SceneCanvas.svelte",
    ],
  },
  vue: { title: "Vue", files: ["packages/vue/src/index.ts"] },
} as const;

const SCENES = {
  fluid: {
    title: "Fluid",
    description:
      "A WebGL2 gradient twisted by domain warping, under typed text, seen through a ripple that follows the caret or the pointer.",
    files: ["index.ts", "shader.ts", "text.ts"],
    component: { svelte: ["fluid.ts", "Fluid.svelte"] },
  },
  ascii: {
    title: "ASCII",
    description:
      "A video, image or camera frame drawn as glyphs: the background keyed out, brightness cut into bands, one glyph per band and a rim around the silhouette.",
    files: ["index.ts", "build.ts", "pipeline.ts", "render.ts"],
    component: { svelte: ["ascii.ts", "Ascii.svelte"] },
  },
  dither: {
    title: "Dither",
    description:
      "A video, an image or a drifting field drawn in a few tones through an ordered Bayer or noise threshold, with a pointer that lights it.",
    files: ["index.ts", "shader.ts"],
    component: { svelte: ["dither.ts", "Dither.svelte"] },
  },
  shot: {
    title: "Shot",
    description:
      "Live markup filmed like a camera: tilted in perspective, drifting at one speed through shots with cuts, behind a lens that blurs it by depth.",
    files: ["index.ts", "lens.ts"],
    component: { svelte: ["shot.ts", "Shot.svelte"] },
    // Its components wrap markup instead of a canvas, so they skip sceneComponent.
    adapter: false,
  },
} as const;

const EXT = { react: "tsx", solid: "tsx", svelte: "ts", vue: "ts" } as const;

export function items(): Item[] {
  const list: Item[] = [
    {
      name: "theme",
      title: "Theme",
      description:
        "The shared look: colour roles for light and dark from one hue, spacing, radius, shadow and motion tokens, base element styles, layout primitives, the site and application shells with their behaviour, display elements (badge, status, card, stat, table, empty state, skeleton, spinner, kbd, snippet, note, breadcrumbs, description list), article typography, enter, exit, stagger and scroll-reveal motion, themed scrollbars, sticky blocks, a scroll progress bar, and a Tailwind v4 mapping.",
      needs: [],
      deps: [],
      files: [
        "index.css",
        "tailwind.css",
        "tokens.css",
        "base.css",
        "layout.css",
        "shell.css",
        "shell.ts",
        "themes.css",
        "elements.css",
        "motion.css",
        "scroll.css",
      ].map((f) => `packages/theme/src/${f}`),
    },
    {
      name: "theme-fonts",
      title: "Theme fonts",
      description:
        "Inter, Source Serif 4, Instrument Sans, Hanken Grotesk and JetBrains Mono, the faces the named themes (dusk, ember, editorial, sage, oat, cobalt) use, self-hosted from Fontsource.",
      needs: ["theme"],
      deps: [
        "@fontsource-variable/inter",
        "@fontsource-variable/source-serif-4",
        "@fontsource-variable/instrument-sans",
        "@fontsource-variable/hanken-grotesk",
        "@fontsource-variable/jetbrains-mono",
      ],
      files: ["packages/theme/src/theme-fonts.css"],
    },
    {
      name: "fonts",
      title: "Fonts",
      description:
        "Geist and Geist Mono, the theme's default type, self-hosted from Fontsource. Skip it when a site loads its own fonts.",
      needs: [],
      deps: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono"],
      files: ["packages/theme/src/fonts.css"],
    },
    {
      name: "components",
      title: "Components",
      description:
        "Styles for the @ui-sdk components in the theme's tokens: buttons, fields, checkbox, radio, switch, tabs, accordion, dialog, popover, menu, select, tooltip and toast. One file for React, Solid, Svelte and Vue.",
      needs: ["theme"],
      deps: ["@ui-sdk/core@0.1.0-beta.25"],
      files: ["packages/theme/src/components.css"],
    },
    {
      name: "ui",
      title: "Scene runtime",
      description:
        "mount, the shared frame clock, the motion preference, on-screen presence, theme-aware colours, image and video sources, and the shared WebGL2 context every scene runs on.",
      needs: [],
      files: [
        "index.ts",
        "scene.ts",
        "clock.ts",
        "motion.ts",
        "presence.ts",
        "paint.ts",
        "source.ts",
        "gl.ts",
      ].map((f) => `packages/ui/src/${f}`),
    },
  ];
  for (const [fw, { title, files }] of Object.entries(FRAMEWORKS)) {
    list.push({
      name: fw,
      title: `${title} adapter`,
      description: `sceneComponent: turns a scene into a ${title} component whose scene options are props.`,
      needs: ["ui"],
      files: [...files],
    });
  }
  for (const [scene, s] of Object.entries(SCENES)) {
    list.push({
      name: scene,
      title: `${s.title} scene`,
      description: s.description,
      needs: ["ui"],
      files: s.files.map((f) => `packages/ui/src/${scene}/${f}`),
    });
    for (const [fw, { title }] of Object.entries(FRAMEWORKS)) {
      const own: readonly string[] = (
        s.component as Record<string, readonly string[]>
      )[fw] ?? [`${scene}.${EXT[fw as keyof typeof EXT]}`];
      list.push({
        name: `${scene}-${fw}`,
        title: `${s.title} for ${title}`,
        description: s.description,
        needs: "adapter" in s ? [scene] : [scene, fw],
        files: own.map((f) => `packages/${fw}/src/${f}`),
      });
    }
  }
  return list;
}

/** Where a repository file lands in a project. */
export function target(path: string): string {
  const [, pkg, , ...rest] = path.split("/");
  const dir = pkg === "ui" ? [] : [pkg];
  return posix.join(BASE, ...dir, ...rest);
}

/** The target each package import resolves to. */
const ENTRIES: Record<string, string> = {
  "@risinghq/ui": "packages/ui/src/index.ts",
  ...Object.fromEntries(
    Object.keys(SCENES).map((name) => [
      `@risinghq/ui/${name}`,
      `packages/ui/src/${name}/index.ts`,
    ]),
  ),
};

/**
 * Rewrites a file for its place in a project: package imports become
 * relative, and `.ts` and `.tsx` extensions go, since most projects do not
 * allow importing them.
 */
export function rewrite(path: string, source: string): string {
  const from = posix.dirname(target(path));
  return source.replace(
    /(from\s+|import\s*\(\s*|import\s+)(["'])([^"']+)\2/g,
    (all, lead: string, quote: string, spec: string) => {
      let next = spec;
      const entry = ENTRIES[spec];
      if (entry) {
        next = posix.relative(from, target(entry));
        if (!next.startsWith(".")) next = `./${next}`;
      }
      if (next.startsWith(".")) next = next.replace(/\.tsx?$/, "");
      return next === spec ? all : `${lead}${quote}${next}${quote}`;
    },
  );
}

export function itemJson(item: Item) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: "registry:lib",
    title: item.title,
    description: item.description,
    dependencies: item.deps ?? [],
    registryDependencies: item.needs.map((n) => `${SITE}/r/${n}.json`),
    files: item.files.map((path) => ({
      path,
      type: "registry:file",
      target: target(path),
      content: rewrite(path, readFileSync(join(ROOT, path), "utf8")),
    })),
  };
}

export function registryJson(list: Item[]) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "risinghq",
    homepage: SITE,
    items: list.map(({ name, title, description, needs, deps, files }) => ({
      name,
      type: "registry:lib",
      title,
      description,
      dependencies: deps ?? [],
      registryDependencies: needs.map((n) => `${SITE}/r/${n}.json`),
      files: files.map((path) => ({
        path,
        type: "registry:file",
        target: target(path),
      })),
    })),
  };
}

const THEME_SRC = join(ROOT, "packages/theme/src");
const HOSTED_FONTS = [
  "geist",
  "geist-mono",
  "inter",
  "source-serif-4",
  "instrument-sans",
  "hanken-grotesk",
  "jetbrains-mono",
];

/** The theme as one stylesheet for a site that installs nothing: the layer
 * statement, then each file index.css imports and components.css, with their
 * imports removed. */
export function hostedThemeCss(): string {
  const read = (name: string) =>
    readFileSync(join(THEME_SRC, name), "utf8").replace(/^@import .*;\n/gm, "");
  const index = readFileSync(join(THEME_SRC, "index.css"), "utf8");
  const layers = index.match(/^@layer [^{;]*;$/m)![0];
  const files = [...index.matchAll(/^@import "\.\/([^"]+)";$/gm)].map(
    (m) => m[1],
  );
  const parts = [...files, "components.css"].map(read);
  return `${layers}\n\n${parts.join("\n")}`;
}

/** The faces the theme and its named themes use, from the Fontsource CDN. */
export function hostedFontsCss(): string {
  return (
    HOSTED_FONTS.map(
      (f) =>
        `@import url("https://cdn.jsdelivr.net/npm/@fontsource-variable/${f}/index.css");`,
    ).join("\n") + "\n"
  );
}

/** Writes registry.json and one file per item into `out`. */
export async function writeRegistry(out: string) {
  const list = items();
  await mkdir(out, { recursive: true });
  const write = (name: string, data: unknown) =>
    writeFile(join(out, name), `${JSON.stringify(data, null, 2)}\n`);
  await write("registry.json", registryJson(list));
  await Promise.all(list.map((i) => write(`${i.name}.json`, itemJson(i))));
  const site = join(out, "..");
  await writeFile(join(site, "theme.css"), hostedThemeCss());
  await writeFile(join(site, "fonts.css"), hostedFontsCss());
  return list.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? join(ROOT, "apps/site/dist/r");
  const n = await writeRegistry(out);
  console.log(`registry: ${n} items in ${relative(process.cwd(), out)}`);
}
