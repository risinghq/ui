// Writes packages/theme/src/sdk.css: @ui-sdk/core's web.css without the rules
// that style bare elements. web.css restyles every a, hr, code and kbd on the
// page, so a site that only wants one component would lose its own link and
// rule styles. The kit ships this copy instead and keeps element defaults in
// base.css, which only a site adopting the whole theme imports.
//
// Two more edits keep one rule set per part. A component in DRAWN has its whole
// look in a sheet of the kit's, so its rules are dropped here. A rule for every
// part, such as [data-slot], and every button rule skip parts that carry
// data-bare.
//
// The page's color-scheme is dropped too. This sheet's layer sits over the
// brand's, so its `light dark` would undo a brand that sets one scheme. So are
// the --lightningcss-* switches beside it: a site whose targets lower
// light-dark() reads them, and these would hold every colour at light.
//
// sdk-layer.css is @ui-sdk/core's layer.css as it is, so a site whose parts all
// run on native elements need not install @ui-sdk at all.
//
// `--check` fails when a copy no longer matches the installed file.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { transform, type Selector, type SelectorComponent } from "lightningcss";

const ROOT = join(import.meta.dirname, "..");
const THEME = join(ROOT, "packages/theme/src");

/** Components the kit draws in full, each in packages/theme/src/<name>.css. */
const DRAWN = ["accordion", "carousel", "navigation-menu"];

/** True when the selector only matches inside a component: it names a data
    attribute, :root or :host, or :has() one. */
function hooked(selector: Selector): boolean {
  return selector.some(
    (part) =>
      (part.type === "attribute" && part.name.startsWith("data-")) ||
      (part.type === "pseudo-class" &&
        (part.kind === "root" || part.kind === "host")) ||
      part.type === "nesting" ||
      (isList(part) && part.selectors.every(hooked)) ||
      (part.type === "pseudo-class" &&
        part.kind === "has" &&
        part.selectors.some(hooked)),
  );
}

type ListPart = Extract<SelectorComponent, { selectors: Selector[] }>;

function isList(part: SelectorComponent): part is ListPart {
  return (
    part.type === "pseudo-class" &&
    (part.kind === "is" || part.kind === "where") &&
    "selectors" in part
  );
}

/** lightningcss serialises an absent option as null, such as the namespace of
    an attribute, but only reads it back when the key is absent. */
function readable<T>(value: T): T {
  if (Array.isArray(value)) return value.map(readable) as T;
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v !== null)
      .map(([key, v]) => [key, readable(v)]),
  ) as T;
}

/** The selector kept for a component, or null when it only names elements.
    A list such as :where(a, button, [data-slot]) keeps its hooked entries. */
function keep(selector: Selector): Selector | null {
  if (hooked(selector)) return selector;
  const lists = selector.filter(isList);
  if (lists.length === 0) return null;
  const narrowed = selector.map((part) =>
    isList(part) ? { ...part, selectors: part.selectors.filter(hooked) } : part,
  );
  return narrowed.some((part) => isList(part) && part.selectors.length === 0)
    ? null
    : narrowed;
}

/** The slot a part of the selector names, "" for [data-slot] with no value. */
function slot(part: SelectorComponent): string | undefined {
  if (part.type !== "attribute" || part.name !== "data-slot") return;
  return part.operation ? part.operation.value : "";
}

function drawn(part: SelectorComponent): boolean {
  const name = slot(part);
  return DRAWN.some((own) => name === own || name?.startsWith(`${own}-`));
}

/** The selector without the components the kit draws, or null when it names
    nothing else. Only :is() and :where() are narrowed: a :not() that lists a
    drawn part still has to exclude it. */
function undrawn(selector: Selector): Selector | null {
  if (selector.some(drawn)) return null;
  const narrowed = selector.map((part) => {
    if (!isList(part)) return part;
    const selectors = part.selectors
      .map(undrawn)
      .filter((s): s is Selector => s !== null);
    const same =
      selectors.length === part.selectors.length &&
      selectors.every((s, i) => s === part.selectors[i]);
    return same ? part : { ...part, selectors };
  });
  if (narrowed.some((part) => isList(part) && part.selectors.length === 0))
    return null;
  return narrowed.every((part, i) => part === selector[i])
    ? selector
    : narrowed;
}

const NOT_BARE = {
  type: "pseudo-class",
  kind: "where",
  selectors: [
    [
      {
        type: "pseudo-class",
        kind: "not",
        selectors: [[{ type: "attribute", name: "data-bare" }]],
      },
    ],
  ],
} as SelectorComponent;

/** A bare button or trigger is the base of a kit part with a look of its own.
    The set matches the parts components.css dresses as buttons. */
const BARE_ABLE = new Set<string | undefined>([
  "",
  "button",
  "dialog-trigger",
  "dialog-close",
  "drawer-trigger",
  "drawer-close",
  "popover-trigger",
  "popover-close",
  "menu-trigger",
  "tooltip-trigger",
]);

/** The selector with every [data-slot] and every button narrowed to parts
    without data-bare. */
function dressed(selector: Selector): Selector {
  if (!selector.some((part) => BARE_ABLE.has(slot(part)) || isList(part)))
    return selector;
  const out = selector.flatMap((part): SelectorComponent[] => {
    if (BARE_ABLE.has(slot(part))) return [part, NOT_BARE];
    if (!isList(part)) return [part];
    const selectors = part.selectors.map(dressed);
    return selectors.every((s, i) => s === part.selectors[i])
      ? [part]
      : [{ ...part, selectors }];
  });
  return out.length === selector.length &&
    out.every((part, i) => part === selector[i])
    ? selector
    : out;
}

export function sdkCss(source: string): string {
  const { code } = transform({
    filename: "web.css",
    code: new TextEncoder().encode(source),
    visitor: {
      Declaration: {
        "color-scheme": () => [],
        custom(property) {
          if (property.name.startsWith("--lightningcss-")) return [];
        },
      },
      Rule: {
        style(rule) {
          const selectors = rule.value.selectors
            .map((selector) => {
              const kept = keep(selector);
              const ours = kept && undrawn(kept);
              return ours && dressed(ours);
            })
            .filter((selector): selector is Selector => selector !== null);
          if (selectors.length === 0) return [];
          // An untouched rule is not handed back: lightningcss cannot read
          // every selector it serialises, so a round trip can fail.
          if (selectors.every((s, i) => s === rule.value.selectors[i])) return;
          return readable({ ...rule, value: { ...rule.value, selectors } });
        },
      },
    },
  });
  return new TextDecoder().decode(code);
}

function installed(name: string): string {
  const require = createRequire(import.meta.url);
  return readFileSync(require.resolve(`@ui-sdk/core/${name}`), "utf8");
}

if (import.meta.main) {
  const copies = {
    "sdk.css": sdkCss(installed("web.css")),
    "sdk-layer.css": installed("layer.css"),
  };

  for (const [name, css] of Object.entries(copies)) {
    const path = join(THEME, name);
    if (!process.argv.includes("--check")) {
      writeFileSync(path, css);
    } else if (!existsSync(path) || readFileSync(path, "utf8") !== css) {
      console.error(`${name} is stale: run bun scripts/sdk-css.ts`);
      process.exitCode = 1;
    }
  }
}
