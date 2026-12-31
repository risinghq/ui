/**
 * Prunes the sheets of one build together: each loses the rules, custom
 * properties and keyframes no word names, then `foldConstants` inlines the
 * tokens nothing overrides.
 */
import { createHash } from "node:crypto";

import { transform } from "lightningcss";

import { checkContrast } from "./contrast.ts";
import { foldConstants, varDefinitions, varReads } from "./fold.ts";
import { addWords, builtProperties, uiVisitor } from "./index.ts";

const LICENSE = /\/\*![\s\S]*?\*\//g;
const COMMENT = /<!--[\s\S]*?-->/g;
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

/** An inline script or style: its name, its attributes and its body. */
export const RAW_TEXT = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;

/**
 * Adds the words a page's markup can match: tag names, attribute names,
 * attribute values other than URLs and prose, and every word of an inline
 * script or style. Text between tags is skipped, so a class named like an
 * English word stays dead when only the copy says it.
 */
export function addMarkupWords(words: Set<string>, html: string): void {
  const tags = html
    .replaceAll(COMMENT, "")
    .replaceAll(RAW_TEXT, (_, name, attributes, body) => {
      addWords(words, body);
      return `<${name}${attributes}>`;
    });
  for (const [, name, attributes] of tags.matchAll(TAG)) {
    words.add(name!.toLowerCase());
    for (const [, key, ...values] of attributes!.matchAll(ATTRIBUTE)) {
      words.add(key!.toLowerCase());
      const value = values.find((v) => v !== undefined) ?? "";
      if (!PROSE.has(key!.toLowerCase())) addWords(words, value);
      if (key!.toLowerCase() === "data-slot")
        addWords(words, `data-slot="${value}"`);
    }
  }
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
  // Minifying keeps only a `/*!` comment that opens the sheet. A bundle ships
  // no comments; notices live in the project's files.
  return minify ? css.replaceAll(LICENSE, "").trimStart() : css;
}

export interface Sheet {
  name: string;
  css: string;
}

export interface PruneOptions {
  theme?: string;
  context?: string | false;
  words: ReadonlySet<string>;
  minify: boolean;
  /** Called for each text role below WCAG AA contrast. */
  warn: (message: string) => void;
}

/** The pruned text of each sheet, in order. */
export function pruneSheets(
  sheets: Sheet[],
  { theme, context, words, minify, warn }: PruneOptions,
): string[] {
  const reads = sheets.map((sheet) => varReads(sheet.css));
  const sets = sheets.map((sheet) => varDefinitions(sheet.css));
  const isBuilt = builtProperties(words);
  return sheets.map(({ name, css: source }, i) => {
    // A custom property another sheet reads stays. One another sheet sets
    // also stays a var(), so that setting still reaches this sheet.
    const used = new Set(words);
    const keep = new Set(words);
    for (const set of sets[i]!) if (isBuilt(set)) keep.add(set);
    for (let j = 0; j < sheets.length; j++) {
      if (j === i) continue;
      for (const read of reads[j]!) {
        used.add(read);
        keep.add(read);
      }
      for (const set of sets[j]!) keep.add(set);
    }
    const css = compile(name, source, { theme, context, words: used }, minify);
    for (const f of checkContrast(css)) {
      warn(
        `${name}: ${f.fg} on ${f.bg} is ${f.ratio.toFixed(2)}:1 in ${f.scheme}, below ${f.min}:1`,
      );
    }
    return minify ? foldConstants(css, { keep }) : css;
  });
}

/** The part of a file name that changes with what pruning wrote. */
export function digest(texts: string[]): string {
  return createHash("sha256")
    .update(texts.join("\0"))
    .digest("hex")
    .slice(0, 8);
}

/** The text of an emitted sheet. */
export function sheetText(source: string | Uint8Array): string {
  return typeof source === "string" ? source : new TextDecoder().decode(source);
}
