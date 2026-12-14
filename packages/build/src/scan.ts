/**
 * A scanner for minified CSS text: custom property declarations with their
 * rule path, and `var()` reads. The fold and the contrast check work on text
 * because lightningcss's JS AST loses number formatting (see index.ts).
 */
import { Features, type Targets, transform } from "lightningcss";

export interface Definition {
  name: string;
  value: string;
  start: number;
  /** Index after the declaration, past its `;` when it has one. */
  end: number;
  /** The enclosing preludes, outermost first, joined by newlines. */
  rule: string;
}

export interface Read {
  name: string;
  /** The text after the top-level comma, when the read has a fallback. */
  fallback?: string;
  start: number;
  end: number;
}

/** A rule path that is `:root` inside nothing but `@layer` blocks. */
export const ROOT_IN_LAYERS = /^(?:@layer [\w.-]+\n)*:root$/;

const NAME = /^--[\w-]+/;

/**
 * Minifies a sheet lightningcss has already lowered for `targets`. The
 * `light-dark()` lowering stays off: it adds its `--lightningcss-*` switches to
 * every `color-scheme` rule on each pass, so a second pass would repeat them.
 */
export function minify(css: string, targets?: Targets): string {
  return transform({
    filename: "scan.css",
    code: Buffer.from(css),
    minify: true,
    targets,
    exclude: Features.LightDark,
  }).code.toString();
}

/** Index after the string or comment that starts at `i`, or `i` when none does. */
function skipQuoted(css: string, i: number): number {
  const c = css[i];
  if (c === '"' || c === "'") {
    let j = i + 1;
    while (j < css.length && css[j] !== c) j += css[j] === "\\" ? 2 : 1;
    return j + 1;
  }
  if (c === "/" && css[i + 1] === "*") {
    const close = css.indexOf("*/", i + 2);
    return close < 0 ? css.length : close + 2;
  }
  return i;
}

/**
 * Index of the `)` that closes the `(` before `i`, and of the first comma at
 * that depth.
 */
function closeParen(css: string, i: number): { close: number; comma: number } {
  let depth = 1;
  let comma = -1;
  while (i < css.length) {
    const next = skipQuoted(css, i);
    if (next !== i) {
      i = next;
      continue;
    }
    const c = css[i];
    if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return { close: i, comma };
    else if (c === "," && depth === 1 && comma < 0) comma = i;
    i++;
  }
  return { close: css.length, comma };
}

/** Index of the `;` or `}` that ends the declaration value starting at `i`. */
function valueEnd(css: string, i: number): number {
  let depth = 0;
  while (i < css.length) {
    const next = skipQuoted(css, i);
    if (next !== i) {
      i = next;
      continue;
    }
    const c = css[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if ((c === ";" || c === "}") && depth <= 0) return i;
    i++;
  }
  return i;
}

/**
 * Every declaration whose property matches `property` in a minified sheet, in
 * source order: by default, every custom property.
 */
export function definitions(css: string, property = NAME): Definition[] {
  const found: Definition[] = [];
  const path: string[] = [];
  let preludeStart = 0;
  let i = 0;
  while (i < css.length) {
    const next = skipQuoted(css, i);
    if (next !== i) {
      // A comment before a prelude, such as a kept license, is not part of it.
      if (css[i] === "/" && !css.slice(preludeStart, i).trim())
        preludeStart = next;
      i = next;
      continue;
    }
    const c = css[i];
    if (c === "{") {
      path.push(css.slice(preludeStart, i).trim());
      preludeStart = ++i;
      continue;
    }
    if (c === "}" || c === ";") {
      if (c === "}") path.pop();
      preludeStart = ++i;
      continue;
    }
    const name =
      i === preludeStart ? property.exec(css.slice(i, i + 200)) : null;
    if (name && css[i + name[0].length] === ":") {
      const valueStart = i + name[0].length + 1;
      const end = valueEnd(css, valueStart);
      found.push({
        name: name[0],
        value: css.slice(valueStart, end).trim(),
        start: i,
        end: css[end] === ";" ? end + 1 : end,
        rule: path.join("\n"),
      });
      i = end;
      preludeStart = i;
      continue;
    }
    i++;
  }
  return found;
}

/** Every `var(--name…)` in the text, outermost first. */
export function reads(css: string): Read[] {
  const found: Read[] = [];
  for (const match of css.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const start = match.index;
    const { close, comma } = closeParen(css, start + 4);
    found.push({
      name: match[1]!,
      fallback: comma < 0 ? undefined : css.slice(comma + 1, close).trim(),
      start,
      end: close + 1,
    });
  }
  return found;
}

/**
 * Replaces each outermost `var()` that `valueOf` resolves. A read it leaves
 * alone keeps its text, with the reads inside its fallback still replaced. A
 * value that would run into a neighbouring word gets a space, since the
 * browser substitutes tokens and never joins two into one.
 */
export function substitute(
  text: string,
  valueOf: (read: Read) => string | undefined,
): string {
  let out = "";
  let at = 0;
  for (const read of reads(text)) {
    if (read.start < at) continue;
    const value = valueOf(read);
    if (value === undefined) continue;
    const before = text.slice(at, read.start);
    const joinsBefore =
      WORD.test(before.at(-1) ?? out.at(-1) ?? "") && WORD.test(value[0] ?? "");
    const joinsAfter =
      WORD.test(value.at(-1) ?? "") && WORD.test(text[read.end] ?? "");
    out += `${before}${joinsBefore ? " " : ""}${value}${joinsAfter ? " " : ""}`;
    at = read.end;
  }
  return out + text.slice(at);
}

/** Characters that join into one token with a neighbour: idents and numbers. */
const WORD = /[\w-]/;

/** The two arguments of the last `fn(` call in the text, and its span. */
export function lastCall(
  text: string,
  fn: string,
): { start: number; end: number; first: string; second: string } | undefined {
  const start = text.lastIndexOf(`${fn}(`);
  if (start < 0) return undefined;
  const open = start + fn.length + 1;
  const { close, comma } = closeParen(text, open);
  if (comma < 0) return undefined;
  return {
    start,
    end: close + 1,
    first: text.slice(open, comma).trim(),
    second: text.slice(comma + 1, close).trim(),
  };
}
