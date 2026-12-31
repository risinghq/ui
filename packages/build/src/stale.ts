/**
 * `ui stale`: lists the kit names a project still uses that the installed kit
 * no longer has. A removed component fails to compile, but a rule for a slot
 * that is gone, a renamed class or an unset token fails without a word.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { sourceFiles } from "./migrate.ts";

/** Both `src` and the built `dist` sit three folders below the package. */
const KIT = fileURLToPath(new URL("../../..", import.meta.url));

const IMPORT = /["']@risinghq\/ui(\/[^"']+)?["']/g;
const SLOT = /data-slot[~|^$*]?["']?\s*[=:]\s*\{?\s*["']?([a-z][\w-]*)/g;
const QUOTED = /["'`]([a-z][\w-]*)["'`]/g;
const KIT_CLASS = /(?<![\w-])ui-[a-z][\w-]*/g;
const CLASS_RULE = /\.([a-z][\w-]*)/g;
/**
 * A rule for the class alone. `.section > h2` or `.masthead .page` only adds to
 * what the kit gave the class, so it does not show that the project styles it.
 */
const OWN_RULE = /(?:^|[{},])\s*\.([a-z][\w-]*)\s*(?=[,{])/gm;
/** A word a script holds on its own, except as the value of another attribute. */
const LONE_WORD = /(?<![=:]\s*)["'`]([a-z][\w-]*)["'`]/g;
/** `class:open` in Svelte, or a key of an object given to `class`. */
const CLASS_SWITCH = /\bclass:([a-z][\w-]*)/g;
const OBJECT_KEY = /([a-z]\w*)\s*:/g;
/** What a scoped sheet aims at the whole page. */
const GLOBAL = /:global\(([^)]*)\)/g;
const CLASS_ATTRIBUTE =
  /\bclass(?:Name|List)?=(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g;
/** A declaration, a quoted name in a script, or `style:--name={…}` in Svelte. */
const TOKEN_SET = /(?<![\w-])(--[A-Za-z][\w-]*)(?:["'`=]|\s*:)/g;
const TOKEN_READ = /var\(\s*(--[A-Za-z][\w-]*)\s*\)/g;
const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g;
/** A line comment starts the line or follows a space, unlike `https://`. */
const SCRIPT_COMMENT = /\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*/gm;

export interface Stale {
  file: string;
  line: number;
  text: string;
}

interface Kit {
  slots: Set<string>;
  classes: Set<string>;
  tokens: Set<string>;
  exports: string[];
}

interface Source {
  file: string;
  text: string;
  /** The parts of the file that hold CSS rules, by line. */
  rules: string[];
  /** The parts of the file that hold markup and script, by line. */
  markup: string[];
}

/** Lists each stale name once per line, in file order. */
export function findStale(
  root: string,
  files: string[],
  kitRoot = KIT,
): Stale[] {
  const kit = readKit(kitRoot);
  const sources = files.map((file) => readSource(root, file));
  const styled = new Set(
    sources.flatMap(({ rules }) => found(OWN_RULE, rules.join("\n"))),
  );
  const worn = classesWorn(sources.map(({ markup }) => markup.join("\n")));
  const tokens = new Set(sources.flatMap(({ text }) => found(TOKEN_SET, text)));

  const stale: Stale[] = [];
  for (const { file, rules, markup } of sources) {
    for (const [index, rule] of rules.entries()) {
      const line = `${rule}\n${markup[index] ?? ""}`;
      const say = (text: string) => stale.push({ file, line: index + 1, text });

      for (const path of new Set(found(IMPORT, line)))
        if (!isExported(kitRoot, kit.exports, path))
          say(`@risinghq/ui${path} is not in the kit`);

      for (const slot of new Set(found(SLOT, line)))
        if (!kit.slots.has(slot)) say(`data-slot "${slot}" is not in the kit`);

      for (const name of new Set(line.match(KIT_CLASS)))
        if (!kit.classes.has(name)) say(`class ${name} is not in the kit`);
      for (const name of classesIn(markup[index] ?? ""))
        if (kit.classes.has(`ui-${name}`) && !styled.has(name))
          say(
            `class ${name} has no rule of its own here; the kit calls it ui-${name}`,
          );

      const reaching = isScoped(file) ? found(GLOBAL, rule).join(" ") : rule;
      for (const name of namesIn([reaching]))
        if (kit.classes.has(`ui-${name}`) && !worn.has(name))
          say(
            `rule .${name} matches nothing here; the kit calls it ui-${name}`,
          );

      for (const token of new Set(found(TOKEN_READ, line)))
        if (!kit.tokens.has(token) && !tokens.has(token))
          say(`${token} is not set by the kit or the project`);
    }
  }
  return stale;
}

function readKit(root: string): Kit {
  const files = sourceFiles(root, [
    "packages/theme/src",
    "packages/ui/src",
    "packages/solid/src",
    "packages/react/src",
  ]);
  const texts = files.map((file) => readFileSync(file, "utf8"));
  const manifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as { exports: Record<string, unknown> };
  return {
    // A part may hand its slot on as a plain string, so any quoted word counts.
    slots: new Set(
      texts.flatMap((text) => [...found(SLOT, text), ...found(QUOTED, text)]),
    ),
    classes: new Set(texts.flatMap((text) => text.match(KIT_CLASS) ?? [])),
    tokens: new Set(texts.flatMap((text) => found(TOKEN_SET, text))),
    exports: Object.entries(manifest.exports).flatMap(([name, target]) =>
      targetsOf(target).map((path) => `${name.slice(1)} ${path}`),
    ),
  };
}

function targetsOf(target: unknown): string[] {
  if (typeof target === "string") return [target];
  if (typeof target !== "object" || target === null) return [];
  return Object.values(target).flatMap(targetsOf);
}

function isExported(root: string, exports: string[], path: string): boolean {
  return exports.some((entry) => {
    const [name = "", target = ""] = entry.split(" ");
    if (!name.endsWith("*")) return name === path;
    const stem = name.slice(0, -1);
    return (
      path.startsWith(stem) &&
      existsSync(join(root, target.replace("*", path.slice(stem.length))))
    );
  });
}

/** Splits a file into its rules and its markup, each keeping line numbers. */
function readSource(root: string, path: string): Source {
  const text = withoutComments(
    readFileSync(path, "utf8"),
    path.endsWith(".css"),
  );
  const file = relative(root, path);
  const blank = (part: string) => part.replaceAll(/[^\n]/g, " ");
  if (path.endsWith(".css"))
    return { file, text, rules: text.split("\n"), markup: [] };

  const STYLE = /<style[^>]*>[\s\S]*?<\/style>/g;
  const markup = text.replaceAll(STYLE, blank);
  let rules = "";
  let end = 0;
  for (const match of text.matchAll(STYLE)) {
    rules += blank(text.slice(end, match.index)) + match[0];
    end = match.index + match[0].length;
  }
  rules += blank(text.slice(end));
  return { file, text, rules: rules.split("\n"), markup: markup.split("\n") };
}

/** A sheet has no line comments, and there `//` is part of an address. */
function withoutComments(text: string, isSheet: boolean): string {
  const comments = isSheet ? BLOCK_COMMENT : SCRIPT_COMMENT;

  return text.replaceAll(comments, (comment) =>
    comment.replaceAll(/[^\n]/g, " "),
  );
}

function namesIn(rules: string[]): Set<string> {
  return new Set(rules.flatMap((rule) => found(CLASS_RULE, rule)));
}

function classesIn(markup: string): Set<string> {
  const names = [...markup.matchAll(CLASS_ATTRIBUTE)].flatMap(
    ([, double, single, code]) =>
      code === undefined
        ? (double ?? single ?? "").split(/\s+/)
        : [...code.matchAll(/["'`]([^"'`]*)["'`]/g)].flatMap((match) =>
            (match[1] ?? "").split(/\s+/),
          ),
  );
  return new Set(names);
}

/** A CSS module or a component file keeps its class names to itself. */
function isScoped(file: string): boolean {
  return !file.endsWith(".css") || file.endsWith(".module.css");
}

/** Every class the project may put on an element, read generously. */
function classesWorn(markups: string[]): Set<string> {
  const worn = markups.flatMap((markup) => [
    ...classesIn(markup),
    ...found(LONE_WORD, markup),
    ...found(CLASS_SWITCH, markup),
    ...[...markup.matchAll(CLASS_ATTRIBUTE)].flatMap(([, , , code]) =>
      found(OBJECT_KEY, code ?? ""),
    ),
  ]);
  return new Set(worn);
}

/** The first group of every match, or an empty string where it is missing. */
function found(pattern: RegExp, text: string): string[] {
  return [...text.matchAll(pattern)].map((match) => match[1] ?? "");
}
