// Writes packages/theme/src/sdk.css: @ui-sdk/core's web.css without the rules
// that style bare elements. web.css restyles every a, hr, code and kbd on the
// page, so a site that only wants one component would lose its own link and
// rule styles. The kit ships this copy instead and keeps element defaults in
// base.css, which only a site adopting the whole theme imports. `--check`
// fails when the copy no longer matches the installed web.css.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { transform, type Selector, type SelectorComponent } from "lightningcss";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "packages/theme/src/sdk.css");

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

/** lightningcss serialises an attribute with no namespace as `namespace:
    null` but only reads it back when the key is absent. */
function readable(selector: Selector): Selector {
  return selector.map((part) => {
    if (part.type !== "attribute" || part.namespace) return part;
    const { namespace: _, ...rest } = part;
    return rest as SelectorComponent;
  });
}

/** The selector kept for a component, or null when it only names elements.
    A list such as :where(a, button, [data-slot]) keeps its hooked entries. */
function keep(selector: Selector): Selector | null {
  if (hooked(selector)) return selector;
  const lists = selector.filter(isList);
  if (lists.length === 0) return null;
  const narrowed = selector.map((part) =>
    isList(part)
      ? { ...part, selectors: part.selectors.filter(hooked).map(readable) }
      : part,
  );
  return narrowed.some((part) => isList(part) && part.selectors.length === 0)
    ? null
    : narrowed;
}

export function sdkCss(source: string): string {
  const { code } = transform({
    filename: "web.css",
    code: new TextEncoder().encode(source),
    visitor: {
      Rule: {
        style(rule) {
          const selectors = rule.value.selectors
            .map(keep)
            .filter((selector): selector is Selector => selector !== null);
          if (selectors.length === 0) return [];
          // An untouched rule is not handed back: lightningcss cannot read
          // every selector it serialises, so a round trip can fail.
          if (selectors.every((s, i) => s === rule.value.selectors[i])) return;
          return { ...rule, value: { ...rule.value, selectors } };
        },
      },
    },
  });
  return new TextDecoder().decode(code);
}

function webCss(): string {
  const require = createRequire(import.meta.url);
  return readFileSync(require.resolve("@ui-sdk/core/web.css"), "utf8");
}

if (import.meta.main) {
  const css = sdkCss(webCss());
  if (process.argv.includes("--check")) {
    if (readFileSync(OUT, "utf8") !== css) {
      console.error("sdk.css is stale: run bun scripts/sdk-css.ts");
      process.exit(1);
    }
  } else {
    writeFileSync(OUT, css);
  }
}
