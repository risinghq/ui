/**
 * Inlines the custom properties a sheet sets once on `:root` and nothing
 * overrides, then minifies again so lightningcss computes what became literal:
 * `calc(2.75rem * .8)` prints as `2.2rem`. Run it on a whole, pruned sheet.
 *
 * A name folds only when every reader would see the same value:
 *
 * - the sheet sets it in exactly one declaration, in a rule whose selector is
 *   `:root` and whose only enclosing at-rules are `@layer`, without
 *   `!important`;
 * - `keep` does not hold it, so no markup, script or other sheet sets or
 *   reads it;
 * - no `@property` registers it, since a registered property computes where
 *   it is set;
 * - its value resolves to tokens with no `var()`, is empty, or is `initial`,
 *   and is no other CSS-wide keyword;
 * - inlining it makes the sheet shorter.
 *
 * A custom property substitutes as tokens, so text substitution of a
 * `var()`-free value is the same as the browser's. Relative values such as
 * `em`, `%`, `currentColor` and `light-dark()` resolve at the reader in both.
 * A property set to `initial` is guaranteed-invalid, so its reads take their
 * fallback, as they would with no declaration at all. lightningcss's
 * `light-dark()` polyfill switches on such a pair, so a sheet that pins one
 * `color-scheme` folds to that scheme's colours.
 */
import type { Targets } from "lightningcss";

import {
  type Read,
  ROOT_IN_LAYERS,
  definitions,
  minify,
  reads,
  substitute,
} from "./scan.ts";

export interface FoldOptions {
  /** Custom property names that must stay: set or read outside this sheet. */
  keep?: ReadonlySet<string>;
  /** lightningcss browser targets for the final minify. */
  targets?: Targets;
}

const KEYWORDS = new Set(["inherit", "unset", "revert", "revert-layer"]);

export function foldConstants(css: string, options: FoldOptions = {}): string {
  const sheet = minify(css, options.targets);
  const keep = options.keep ?? new Set<string>();
  const defs = definitions(sheet);
  const allReads = reads(sheet);
  const registered = new Set(
    [...sheet.matchAll(/@property\s*(--[\w-]+)/g)].map((match) => match[1]!),
  );
  const count = new Map<string, number>();
  for (const def of defs) count.set(def.name, (count.get(def.name) ?? 0) + 1);

  const candidates = new Map<string, string>();
  for (const def of defs) {
    if (
      count.get(def.name) === 1 &&
      ROOT_IN_LAYERS.test(def.rule) &&
      !keep.has(def.name) &&
      !registered.has(def.name) &&
      !/!important$/i.test(def.value) &&
      !KEYWORDS.has(def.value.toLowerCase())
    )
      candidates.set(def.name, def.value);
  }

  // Resolve chains between candidates; a name whose value keeps a var() drops.
  const resolved = new Map<string, string>();
  const resolving = new Set<string>();
  const resolve = (name: string): string | undefined => {
    if (resolved.has(name)) return resolved.get(name);
    if (resolving.has(name) || !candidates.has(name)) return undefined;
    resolving.add(name);
    const raw = candidates.get(name)!;
    const value =
      raw.toLowerCase() === "initial"
        ? INVALID
        : substitute(raw, readOf(resolve));
    resolving.delete(name);
    if (/var\(/i.test(value)) return undefined;
    resolved.set(name, value);
    return value;
  };

  const folded = new Map<string, string>();
  for (const def of defs) {
    const value = candidates.has(def.name) ? resolve(def.name) : undefined;
    if (value === undefined) continue;
    const once = readOf((name) => (name === def.name ? value : undefined));
    const readBytes = allReads
      .filter((read) => read.name === def.name)
      .reduce((sum, read) => {
        const text = once(read);
        return (
          sum + (text === undefined ? 0 : read.end - read.start - text.length)
        );
      }, 0);
    if (readBytes + def.end - def.start > 0) folded.set(def.name, value);
  }
  if (folded.size === 0) return sheet;

  let out = "";
  let at = 0;
  for (const def of defs) {
    if (!folded.has(def.name)) continue;
    out += sheet.slice(at, def.start);
    at = def.end;
  }
  out += sheet.slice(at);
  return minify(
    substitute(
      out,
      readOf((name) => folded.get(name)),
    ),
    options.targets,
  );
}

/** Marks a property set to `initial`, whose reads take their fallback. */
const INVALID = "\u0000";

/**
 * The text a `var()` read becomes, given each name's value: the value, or the
 * fallback for a guaranteed-invalid name. Undefined leaves the read as it is.
 */
function readOf(
  valueOf: (name: string) => string | undefined,
): (read: Read) => string | undefined {
  const read = (r: Read): string | undefined => {
    const value = valueOf(r.name);
    if (value !== INVALID) return value;
    return r.fallback === undefined ? undefined : substitute(r.fallback, read);
  };
  return read;
}

/** The custom property names a sheet reads with `var()`. */
export function varReads(css: string): Set<string> {
  return new Set(reads(css).map((read) => read.name));
}

/** The custom property names a sheet sets. */
export function varDefinitions(css: string): Set<string> {
  return new Set(definitions(minify(css)).map((def) => def.name));
}
