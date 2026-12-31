/**
 * Compiles the kit's style sheet for one app. Pass `uiVisitor` to
 * lightningcss's `bundle` or `transform` for the sheet that imports
 * `@risinghq/ui/theme.css`:
 *
 *   bundleAsync({ filename, visitor: uiVisitor({ theme: "console",
 *     context: "app", content: ["src/**\/*.tsx"] }) })
 *
 * The output is the sheet the app would write by hand. The visitor compiles as
 * if <html> carries `data-theme` and `data-context` with the given values and
 * no other element carries either. It rewrites those selectors to `:root` and
 * drops the other themes and contexts, so the markup sets neither attribute.
 * With `context: false` the context selectors stay, and the markup sets them;
 * `theme: false` does the same for the themes.
 * Then it drops what the app never uses: a selector whose class, `data-*`
 * attribute or element name appears in no content file, a custom property no
 * kept declaration reads, a `:root` custom property a later `:root` rule in
 * the same layer, a later layer or no layer sets again, a layered
 * declaration an unlayered rule sets over on every element it matches, an
 * unused `@keyframes` or `@property`, and every rule or block left empty.
 *
 * A name is used when it appears as a word in a content file, as in
 * Tailwind's content scan. A name a script builds at run time counts when the
 * file holds its start up to a hyphen, as `cal-${part}` or `"cal-" + part`, and
 * `dataset.fooBar` names `data-foo-bar`. A name with no such start is not seen;
 * write it whole in the source. A class with other characters in it, as the
 * `sm:hover:mt-2` of Tailwind or UnoCSS, is used when each of its words is.
 * The `data-v-` mark of a scoped Vue style is always used, and its class decides.
 * List every file that renders markup, including
 * kit components the app renders.
 */
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type {
  CustomAtRules,
  Rule,
  Selector,
  SelectorComponent,
  Visitor,
} from "lightningcss";

export {
  CONTRAST_PAIRS,
  type ContrastFailure,
  type ContrastPair,
  checkContrast,
} from "./contrast.ts";
export { type FoldOptions, foldConstants } from "./fold.ts";
export { type Look, type LookOptions, lookAt } from "./look.ts";

export interface UiCssOptions {
  /**
   * The theme the app wears; omit for the default look. `false` keeps every
   * theme's rules, for a site whose readers change the theme.
   */
  theme?: string | false;
  /**
   * `app` or `site`; omit for `site`. `false` keeps every context's rules, for
   * a site whose pages set data-context themselves, such as an app beside its
   * marketing pages.
   */
  context?: string | false;
  /** Globs of the files that render markup. */
  content?: string[];
  /** Directory the globs resolve against; defaults to the working directory. */
  cwd?: string;
  /** The words the markup uses, in place of scanning `content`. */
  words?: ReadonlySet<string>;
  /** `false` resolves the theme and context and keeps every rule. */
  prune?: boolean;
  /** Receives the custom properties `brandInTokens` finds in the sheet. */
  onBrandInTokens?: (names: string[]) => void;
}

type Words = ReadonlySet<string>;

/** A word set that holds every word, so nothing counts as unused. */
class EveryWord extends Set<string> {
  override has(): boolean {
    return true;
  }
}
type Pinned = ReadonlyMap<string, string | undefined>;

const WORD = /[\w-]+/g;
const STRING = /(["'`])([\w-]+)\1/g;
const PREFIX = /(?<![\w-])([A-Za-z][\w-]*-)\$\{/g;
const PROPERTY_START = /^--\w[\w-]*-$/;
const PROPERTY_END = /(?<![\w-])--\$\{[^{}]*\}(-[\w-]+)/g;
const DATASET = /\bdataset(?:\.|\[["'`])([A-Za-z]\w*)/g;
const KEY = /([A-Za-z][\w-]*)["'`]?\s*:/g;
// Where a text names the slot attribute. `[data-slot` opens a CSS selector.
const SLOT = /(?<!\[)data-slot(?![\w-])|\bdataset\.slot\b/g;
// What follows it: `"button"` after `=`, `:` or `,`, or markup's bare `=button`.
const SLOT_VALUE =
  /^(?:\\?["'`]?\]?\s*[=:,]\s*(\\?["'`])([\w-]+)\1|=([\w-]+)(?=[\s>/]))/;
const SLOT_READ = /^\\?["'`]\s*\)/;
/** Stands for a slot set to something other than a literal. */
const ANY_SLOT = "data-slot=";
/** Stands for the start of a custom property that a script fills in. */
const ANY_START = "--*";

/**
 * Adds every word of a text, and each whole string literal and each template
 * prefix again as `"name`: a script can join either into a longer name at
 * runtime. An object key is added again as `name:`, since @ui-sdk names its
 * parts by key. The value of a slot is added again as `data-slot=name`, and the
 * end of a custom property such as `--${part}-hold` as `--*-hold`.
 */
export function addWords(words: Set<string>, text: string): void {
  for (const { index, 0: name } of text.matchAll(SLOT)) {
    const start = index + name.length;
    const rest = text.slice(start, start + 80);
    if (SLOT_READ.test(rest)) continue;
    const [, , quoted, bare] = SLOT_VALUE.exec(rest) ?? [];
    words.add(ANY_SLOT + (quoted ?? bare ?? ""));
  }
  for (const word of text.match(WORD) ?? []) words.add(word);
  for (const [, , name] of text.matchAll(STRING)) words.add(`"${name}`);
  for (const [, key] of text.matchAll(KEY)) words.add(`${key}:`);
  for (const [, prefix] of text.matchAll(PREFIX)) words.add(`"${prefix}`);
  for (const [, end] of text.matchAll(PROPERTY_END)) words.add(ANY_START + end);
  for (const [, key = ""] of text.matchAll(DATASET))
    words.add(`data-${key.replaceAll(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
}

/**
 * Returns a test for the custom properties whose names a script builds, as in
 * `--size-${name}` or `--${part}-hold`.
 */
export function builtProperties(
  words: ReadonlySet<string>,
): (name: string) => boolean {
  const all = [...words];
  const starts = all.filter((word) => PROPERTY_START.test(word));
  const ends = all
    .filter((word) => word.startsWith(ANY_START))
    .map((word) => word.slice(ANY_START.length));
  return (name) =>
    starts.some((start) => name.startsWith(start)) ||
    ends.some((end) => name.slice(2).endsWith(end));
}

/** Every word in the content files: class names, attribute names and values, tags. */
export function contentWords(
  globs: string[],
  cwd = process.cwd(),
): Set<string> {
  const words = new Set<string>();
  for (const file of globs.flatMap((glob) => globSync(glob, { cwd })))
    addWords(words, readFileSync(join(cwd, file), "utf8"));
  return words;
}

/**
 * The visitor reads the whole sheet once on entry and plans what survives,
 * then deletes and rewrites single nodes. It never hands a kept declaration
 * back to lightningcss: its JS AST drops the integer flag on numeric tokens,
 * so a returned `5%` would print as `5.0%`.
 */
export function uiVisitor(options: UiCssOptions): Visitor<CustomAtRules> {
  const pinned = new Map<string, string | undefined>();
  if (options.theme !== false) pinned.set("data-theme", options.theme);
  if (options.context !== false)
    pinned.set("data-context", options.context ?? "site");
  const prune = options.prune !== false;
  const words = !prune
    ? new EveryWord()
    : (options.words ?? contentWords(options.content ?? [], options.cwd));
  let plan: Plan = {
    alive: new Set(),
    keepNames: new Set(),
    overridden: new Map(),
    shadowed: new Map(),
  };
  const frames: Frame[] = [];
  const enter = (rule: Rule) => {
    const key = ruleKey(rule);
    if (key && !plan.alive.has(key)) return [];
    if (rule.type === "style")
      frames.push({ key: key ?? "", seen: new Set(), counts: new Map() });
    return undefined;
  };
  const exit = (rule: Rule) => {
    if (rule.type === "style" && frames.at(-1)?.key === ruleKey(rule))
      frames.pop();
    return undefined;
  };
  return {
    StyleSheet(sheet) {
      const brand = options.onBrandInTokens && brandInTokens(sheet.rules);
      if (brand?.length) options.onBrandInTokens!(brand);
      plan = planSheet(sheet.rules, pinned, words);
    },
    // lightningcss serializes each visited rule with its whole subtree, and a
    // layer block holds most of the sheet. A layer block left empty is not
    // visited: lightningcss prints it as a `@layer name;` statement, which
    // keeps the layer order. Without pruning only style rules die.
    Rule: prune
      ? Object.fromEntries(PRUNED.map((type) => [type, enter]))
      : { style: enter },
    RuleExit: { style: exit },
    Selector(selector) {
      const compiled = compileSelector(selector, pinned, words);
      if (!compiled) return [];
      const id = JSON.stringify(compiled);
      const frame = frames.at(-1);
      if (frame?.seen.has(id)) return [];
      frame?.seen.add(id);
      return id === JSON.stringify(selector)
        ? undefined
        : withoutNulls(compiled);
    },
    Declaration(declaration) {
      const frame = frames.at(-1);
      const property = propertyName(declaration);
      if (property)
        return frame && plan.shadowed.get(frame.key)?.has(property)
          ? []
          : undefined;
      const name = (declaration.value as { name: string }).name;
      if (!plan.keepNames.has(name)) return [];
      const entry = frame && plan.overridden.get(frame.key)?.get(name);
      if (!frame || !entry) return undefined;
      const nth = (frame.counts.get(name) ?? 0) + 1;
      frame.counts.set(name, nth);
      return isOverridden(entry, nth) ? [] : undefined;
    },
  };
}

/** Rule types the prune can delete, every one but `layer-block`. */
const PRUNED = [
  "style",
  "keyframes",
  "property",
  "media",
  "supports",
  "container",
  "scope",
  "starting-style",
  "moz-document",
  "nesting",
] as const;

interface Frame {
  key: string;
  /** Compiled selectors already kept in this rule. */
  seen: Set<string>;
  /** How many declarations of each overridden property this rule has passed. */
  counts: Map<string, number>;
}

interface Override {
  /** Declarations of the property in this rule. */
  count: number;
  /** This rule holds the winner, its last declaration of the property. */
  keepLast: boolean;
}

interface Plan {
  /** Location keys of the rules that survive. */
  alive: Set<string>;
  /** Custom properties something reads. */
  keepNames: Set<string>;
  /** Per rule, the custom properties a later `:root` declaration sets again. */
  overridden: Map<string, Map<string, Override>>;
  /** Per layered rule, the properties an unlayered rule always sets over it. */
  shadowed: Map<string, Set<string>>;
}

const isOverridden = (entry: Override, nth: number) =>
  !(entry.keepLast && nth === entry.count);

function planSheet(rules: Rule[], pinned: Pinned, words: Words): Plan {
  const live = pruneRules(rules, pinned, words);
  const overridden = findOverridden(live);
  for (const site of styleSites(live)) {
    const entries = overridden.get(site.key);
    if (!entries) continue;
    const counts = new Map<string, number>();
    site.block.declarations = site.block.declarations.filter((declaration) => {
      const name = customName(declaration);
      const entry = name && entries.get(name);
      if (!name || !entry) return true;
      counts.set(name, (counts.get(name) ?? 0) + 1);
      return !isOverridden(entry, counts.get(name)!);
    });
  }
  const shadowed = findShadowed(live);
  for (const site of styleSites(live)) {
    const properties = shadowed.get(site.key);
    if (!properties) continue;
    site.block.declarations = site.block.declarations.filter(
      (declaration) => !properties.has(propertyName(declaration) ?? ""),
    );
  }
  const keepNames =
    words instanceof EveryWord
      ? new EveryWord()
      : dropUnusedProperties(live, words);
  const alive = new Set<string>();
  walk(dropUnusedAtRules(live, words, keepNames), (rule) => {
    const key = ruleKey(rule);
    if (key) alive.add(key);
  });
  return { alive, keepNames, overridden, shadowed };
}

function ruleKey(rule: Rule): string | undefined {
  const loc = (
    rule as {
      value?: { loc?: { source_index: number; line: number; column: number } };
    }
  ).value?.loc;
  return loc && `${loc.source_index}:${loc.line}:${loc.column}`;
}

/** Group rules whose children sit in `value.rules`. */
const GROUPS = new Set([
  "media",
  "supports",
  "layer-block",
  "container",
  "scope",
  "starting-style",
  "moz-document",
  "nesting",
]);

function children(rule: Rule): Rule[] | undefined {
  if (rule.type === "style") return rule.value.rules ?? [];
  if (GROUPS.has(rule.type))
    return (rule as { value: { rules: Rule[] } }).value.rules;
  return undefined;
}

const withChildren = (rule: Rule, rules: Rule[]): Rule =>
  ({ ...rule, value: { ...(rule as { value: object }).value, rules } }) as Rule;

function walk(rules: Rule[], visit: (rule: Rule) => void) {
  for (const rule of rules) {
    visit(rule);
    walk(children(rule) ?? [], visit);
  }
}

/** lightningcss reads a missing optional field but rejects some nulls it wrote. */
function withoutNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withoutNulls) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== null)
        .map(([key, item]) => [key, withoutNulls(item)]),
    ) as T;
  return value;
}

// Selectors

const ROOT: SelectorComponent = { type: "pseudo-class", kind: "root" };
/** Pseudo-classes that match when any of their selectors matches. */
const ANY_OF = new Set(["is", "where", "any", "has"]);
/** Combinators that relate two elements, as opposed to an element and its pseudo-element. */
const RELATIONS = new Set([
  "descendant",
  "child",
  "next-sibling",
  "later-sibling",
]);

const isTag = (selector: Selector, tag: string) =>
  selector.length === 1 &&
  selector[0]?.type === "type" &&
  selector[0].name === tag;

/** The marks of a component's own styles. The compiler writes them, so no source file names them. */
const VUE_SCOPE = /^data-v-[\da-f]{8}$/;
const SVELTE_SCOPE = /^svelte-[\da-z]+$/;

/** Whether the content holds the start of a name that a script finishes at runtime. */
function isStarted(name: string, words: Words): boolean {
  for (let cut = name.indexOf("-"); cut > 0; cut = name.indexOf("-", cut + 1)) {
    const prefix = name.slice(0, cut + 1);
    if (!words.has(`"${prefix}`)) continue;
    // `data-` starts every data attribute and proves nothing alone, so the
    // rest of the name has to appear as well.
    if (prefix !== "data-" || words.has(name.slice(cut + 1))) return true;
  }
  return false;
}

const isNamed = (name: string, words: Words) =>
  words.has(name) || isStarted(name, words);

/** Whether the content holds a class, or every word of a utility such as `sm:hover:mt-2`. */
const classNamed = (name: string, words: Words) =>
  isNamed(name, words) ||
  (name.match(WORD) ?? []).every((word) => isNamed(word, words));

/**
 * Whether the content can set a slot. `label`, `switch` and `progress` are in
 * every bundle as plain words, so a slot counts only as a value of `data-slot`.
 * Once a script computes one, any whole string can be the name, and so can the
 * two halves @ui-sdk joins: `"command"` and the key or string `item-icon` give
 * `command-item-icon`.
 */
function slotNamed(slot: string, words: Words): boolean {
  if (words.has(ANY_SLOT + slot)) return true;
  if (!words.has(ANY_SLOT)) return false;
  if (words.has(`"${slot}`) || isStarted(slot, words)) return true;
  for (let cut = slot.indexOf("-"); cut > 0; cut = slot.indexOf("-", cut + 1)) {
    if (!words.has(`"${slot.slice(0, cut)}`)) continue;
    const part = slot.slice(cut + 1);
    if (words.has(`"${part}`) || words.has(`${part}:`)) return true;
  }
  return false;
}

/**
 * The selector with pinned attributes resolved to `:root`, or null when it can
 * match nothing in the app.
 */
function compileSelector(
  selector: Selector,
  pinned: Pinned,
  words: Words,
): Selector | null {
  const out: SelectorComponent[] = [];
  // A pinned attribute marks <html> only, so its compound must allow <html>,
  // and no element relation may come before it: <html> has no parent or
  // sibling element.
  let pinnedHere = false;
  let excludesHtml = false;
  let related = false;
  const compoundOk = () => {
    const ok = !(pinnedHere && excludesHtml);
    pinnedHere = false;
    excludesHtml = false;
    return ok;
  };
  for (const part of selector) {
    if (part.type === "combinator") {
      if (!compoundOk()) return null;
      if (RELATIONS.has(part.value)) related = true;
      out.push(part);
    } else if (part.type === "attribute" && pinned.has(part.name)) {
      const value = pinned.get(part.name);
      const op = part.operation;
      if (value === undefined || related) return null;
      if (op && !(op.operator === "equal" && op.value === value)) return null;
      pinnedHere = true;
      out.push(ROOT);
    } else if (part.type === "pseudo-class" && part.kind === "not") {
      if (part.selectors.some((inner) => isTag(inner, "html")))
        excludesHtml = true;
      // An argument that matches nothing excludes nothing, so it may go. With
      // none left, :not() matches everything but keeps its specificity.
      const kept = pruneArguments(part.selectors, false, pinned, words);
      const selectors = kept.length
        ? kept
        : part.selectors.map((s) => resolvePinned(s, pinned));
      out.push({ ...part, selectors });
    } else if (part.type === "pseudo-class" && ANY_OF.has(part.kind)) {
      const inner = (part as { selectors: Selector[] }).selectors;
      const where = part.kind === "where";
      // `:where()` adds no specificity, so one that matches everything says
      // nothing. Alone in its compound it is what the compound matches.
      const alone = !out.length || out.at(-1)!.type === "combinator";
      if (
        where &&
        !alone &&
        inner.some((s) => excludesNothing(s, pinned, words))
      )
        continue;
      const selectors = pruneArguments(inner, where, pinned, words);
      if (!selectors.length) return null;
      out.push({ ...part, selectors } as SelectorComponent);
    } else {
      if (part.type === "type" && part.name !== "html") {
        if (!words.has(part.name)) return null;
        excludesHtml = true;
      }
      if (
        part.type === "class" &&
        !SVELTE_SCOPE.test(part.name) &&
        !classNamed(part.name, words)
      )
        return null;
      if (
        part.type === "attribute" &&
        part.name.startsWith("data-") &&
        !VUE_SCOPE.test(part.name)
      ) {
        if (!isNamed(part.name, words)) return null;
        const op = part.operation;
        const named = part.name === "data-slot" ? slotNamed : isNamed;
        if (
          op?.operator === "equal" &&
          op.value.split(/\s+/).some((w) => w && !named(w, words))
        )
          return null;
      }
      out.push(part);
    }
  }
  return compoundOk() ? out : null;
}

/** Whether a selector is one `:not()` whose every argument matches nothing. */
function excludesNothing(
  selector: Selector,
  pinned: Pinned,
  words: Words,
): boolean {
  const [part, ...rest] = selector;
  return (
    !rest.length &&
    part?.type === "pseudo-class" &&
    part.kind === "not" &&
    part.selectors.every((s) => compileSelector(s, pinned, words) === null)
  );
}

/**
 * The live arguments of a selector-list pseudo-class, compiled, or none when
 * nothing matches. A pseudo-class takes the specificity of its most specific
 * argument (:where takes none), so the first dead argument to rise above the
 * ones before it, or one of a specificity this cannot compute, stays and still
 * matches nothing.
 */
function pruneArguments(
  args: Selector[],
  where: boolean,
  pinned: Pinned,
  words: Words,
): Selector[] {
  const compiled = args.map((s) => compileSelector(s, pinned, words));
  const live = compiled.filter((s): s is Selector => s !== null);
  if (!live.length || where) return live;
  let ceiling = live.reduce<Specificity | null>(
    (max, s) => higher(max, specificity(s)),
    [0, 0, 0],
  );
  return args.flatMap((arg, i) => {
    const kept = compiled[i];
    if (kept) return [kept];
    const own = specificity(arg);
    if (ceiling && own) {
      if (higher(ceiling, own) === ceiling) return [];
      ceiling = own;
    }
    return [resolvePinned(arg, pinned)];
  });
}

type Specificity = [number, number, number];

/** The larger of two specificities, or null when either is unknown. */
function higher(
  a: Specificity | null,
  b: Specificity | null,
): Specificity | null {
  if (!a || !b) return null;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i]! > b[i]! ? a : b;
  return a;
}

/** The selector's specificity, or null for a part it cannot weigh, like `&`. */
function specificity(selector: Selector): Specificity | null {
  const total: Specificity = [0, 0, 0];
  for (const part of selector) {
    if (part.type === "id") total[0]++;
    else if (part.type === "class" || part.type === "attribute") total[1]++;
    else if (part.type === "type") total[2]++;
    else if (part.type === "nesting") return null;
    else if (part.type === "pseudo-element") {
      if ("selectors" in part || "names" in part) return null;
      total[2]++;
    } else if (part.type === "pseudo-class") {
      if (part.kind === "where") continue;
      if (part.kind === "not" || ANY_OF.has(part.kind)) {
        const args = (part as { selectors: Selector[] }).selectors;
        const max = args.reduce<Specificity | null>(
          (m, s) => higher(m, specificity(s)),
          [0, 0, 0],
        );
        if (!max) return null;
        for (let i = 0; i < 3; i++) total[i] = total[i]! + max[i]!;
      } else if ("selectors" in part || ("of" in part && part.of)) return null;
      else total[1]++;
    }
  }
  return total;
}

/** The selector with each matching pinned attribute, at any depth, as `:root`. */
function resolvePinned(selector: Selector, pinned: Pinned): Selector {
  return selector.map((part): SelectorComponent => {
    if (part.type === "attribute" && pinned.has(part.name)) {
      const value = pinned.get(part.name);
      const op = part.operation;
      const matches =
        value !== undefined &&
        (!op || (op.operator === "equal" && op.value === value));
      return matches ? ROOT : part;
    }
    const inner = (part as { selectors?: Selector[] }).selectors;
    if (part.type !== "pseudo-class" || !Array.isArray(inner)) return part;
    return {
      ...part,
      selectors: inner.map((s) => resolvePinned(s, pinned)),
    } as SelectorComponent;
  });
}

function compileSelectors(
  selectors: Selector[],
  pinned: Pinned,
  words: Words,
): Selector[] {
  const seen = new Set<string>();
  return selectors.flatMap((selector) => {
    const compiled = compileSelector(selector, pinned, words);
    const id = JSON.stringify(compiled);
    if (!compiled || seen.has(id)) return [];
    seen.add(id);
    return [compiled];
  });
}

// Rules

function pruneRules(rules: Rule[], pinned: Pinned, words: Words): Rule[] {
  return rules.flatMap((rule): Rule[] => {
    if (rule.type === "style") {
      const selectors = compileSelectors(rule.value.selectors, pinned, words);
      if (!selectors.length) return [];
      const nested = pruneRules(rule.value.rules ?? [], pinned, words);
      return [{ ...rule, value: { ...rule.value, selectors, rules: nested } }];
    }
    const inner = children(rule);
    if (!inner) return [rule];
    const nested = pruneRules(inner, pinned, words);
    return nested.length ? [withChildren(rule, nested)] : [];
  });
}

// Custom properties

interface Declared {
  property: string;
  value: unknown;
}
interface Block {
  declarations: Declared[];
  importantDeclarations: Declared[];
}
interface StyleSite {
  key: string;
  block: Block;
  selectors: Selector[];
  layer: string;
  conditional: boolean;
}

/** Each style rule with its enclosing layer path and whether a condition wraps it. */
function styleSites(
  rules: Rule[],
  layer = "",
  conditional = false,
): StyleSite[] {
  return rules.flatMap((rule): StyleSite[] => {
    if (rule.type === "style") {
      const site = {
        key: ruleKey(rule) ?? "",
        block: rule.value.declarations as Block,
        selectors: rule.value.selectors,
        layer,
        conditional,
      };
      return [site, ...styleSites(rule.value.rules ?? [], layer, true)];
    }
    if (rule.type === "layer-block") {
      const name = (rule.value.name ?? []).join(".");
      return styleSites(rule.value.rules, `${layer}/${name}`, conditional);
    }
    const inner = children(rule);
    return inner ? styleSites(inner, layer, true) : [];
  });
}

/**
 * The name of a custom property. lightningcss files every property it does
 * not parse, such as text-wrap or content, under `custom` too.
 */
function customName(declaration: Declared): string | undefined {
  if (declaration.property !== "custom") return undefined;
  const name = (declaration.value as { name: string }).name;
  return name.startsWith("--") ? name : undefined;
}

/**
 * The cascade rank of each named top-level layer, keyed by its `styleSites`
 * path: layers rank in the order a statement or block first names them.
 */
function layerRanks(rules: Rule[]): Map<string, number> {
  const rank = new Map<string, number>();
  const add = (name: string[] | null | undefined) => {
    if (!name?.length) return;
    const path = `/${name[0]}`;
    if (!rank.has(path)) rank.set(path, rank.size);
  };
  for (const rule of rules) {
    if (rule.type === "layer-statement") rule.value.names.forEach(add);
    if (rule.type === "layer-block") add(rule.value.name);
  }
  return rank;
}

const isRoot = (selectors: Selector[]) =>
  selectors.length === 1 &&
  selectors[0]!.length === 1 &&
  selectors[0]![0]!.type === "pseudo-class" &&
  selectors[0]![0]!.kind === "root";

/**
 * The custom properties on `:root` that an unconditional `:root` declaration
 * always beats. A later one in the same layer wins on order at the same
 * specificity. One in a later top-level layer, or unlayered, wins over every
 * normal declaration in an earlier layer, whatever condition wraps it.
 */
function findOverridden(rules: Rule[]): Plan["overridden"] {
  const sites = styleSites(rules).filter((site) => isRoot(site.selectors));
  const rank = layerRanks(rules);
  const winner = new Map<string, number>();
  const unlayered = new Set<string>();
  const topRank = new Map<string, number>();
  sites.forEach((site, index) => {
    if (site.conditional) return;
    const siteRank = rank.get(site.layer);
    for (const declaration of site.block.declarations) {
      const name = customName(declaration);
      if (!name) continue;
      winner.set(`${site.layer} ${name}`, index);
      if (site.layer === "") unlayered.add(name);
      if (siteRank !== undefined && siteRank > (topRank.get(name) ?? -1))
        topRank.set(name, siteRank);
    }
  });
  const laterLayer = (site: StyleSite, name: string) => {
    const siteRank = rank.get(site.layer);
    return siteRank !== undefined && siteRank < (topRank.get(name) ?? -1);
  };
  const overridden: Plan["overridden"] = new Map();
  sites.forEach((site, index) => {
    const important = new Set(site.block.importantDeclarations.map(customName));
    const counts = new Map<string, number>();
    for (const declaration of site.block.declarations) {
      const name = customName(declaration);
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    for (const [name, count] of counts) {
      if (important.has(name)) continue;
      if (
        (site.layer !== "" && unlayered.has(name)) ||
        laterLayer(site, name)
      ) {
        if (!overridden.has(site.key)) overridden.set(site.key, new Map());
        overridden.get(site.key)!.set(name, { count, keepLast: false });
        continue;
      }
      const last = winner.get(`${site.layer} ${name}`);
      if (last === undefined || last < index || important.has(name)) continue;
      const keepLast = last === index;
      if (keepLast && count === 1) continue;
      if (!overridden.has(site.key)) overridden.set(site.key, new Map());
      overridden.get(site.key)!.set(name, { count, keepLast });
    }
  });
  return overridden;
}

/**
 * The custom properties that a later unconditional rule on `:root` in
 * `rising-tokens` sets again. The kit sets each token once there, so a repeat
 * is a project brand in the wrong layer: the kit's `[data-context]` rules in
 * the same layer outrank `:root`, so the brand stops at every context.
 */
export function brandInTokens(rules: Rule[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const site of styleSites(rules)) {
    if (site.layer !== "/rising-tokens" || site.conditional) continue;
    if (!site.selectors.some((selector) => isRoot([selector]))) continue;
    const names = new Set(site.block.declarations.map(customName));
    for (const name of names) {
      if (!name) continue;
      if (seen.has(name)) repeated.add(name);
      seen.add(name);
    }
  }
  return [...repeated];
}

// Shadowed declarations

/** A declaration's property with its vendor prefix, or undefined for a custom property. */
function propertyName(declaration: {
  property: string;
  value: unknown;
}): string | undefined {
  if (declaration.property === "custom") {
    const name = (declaration.value as { name: string }).name;
    return name.startsWith("--") ? undefined : name;
  }
  const id = (
    declaration.property === "unparsed"
      ? (declaration.value as { propertyId: object }).propertyId
      : declaration
  ) as { property: string; vendorPrefix?: string[] };
  const prefix = id.vendorPrefix?.join(",");
  return prefix ? `${id.property} ${prefix}` : id.property;
}

/** A compound's parts, with `html` as `:root`, which is the same element. */
const compoundParts = (parts: SelectorComponent[]) =>
  new Set(
    parts.map((part) =>
      JSON.stringify(
        part.type === "type" && part.name === "html" ? ROOT : part,
      ),
    ),
  );

/**
 * Whether every element `target` matches also matches `winner`: the winner is
 * one compound, and the target's last compound holds each of its parts.
 */
function covers(winner: Selector, target: Selector): boolean {
  if (JSON.stringify(winner) === JSON.stringify(target)) return true;
  const last = target.findLastIndex((part) => part.type === "combinator");
  const subject = target.slice(last + 1);
  const pseudo = (parts: SelectorComponent[]) =>
    parts.some((part) => part.type === "pseudo-element");
  if (winner.some((part) => part.type === "combinator")) return false;
  if (pseudo(winner) || pseudo(subject)) return false;
  const have = compoundParts(subject);
  return [...compoundParts(winner)].every((part) => have.has(part));
}

/**
 * The normal declarations in layered rules that an unconditional, unlayered
 * rule sets over on every element they match. Unlayered normal declarations
 * beat layered ones whatever their specificity. Nothing is shadowed when an
 * unlayered declaration says `revert-layer`, which hands back to the layers.
 */
function findShadowed(rules: Rule[]): Plan["shadowed"] {
  const sites = styleSites(rules);
  const unlayered = sites.filter((site) => site.layer === "");
  if (
    unlayered.some((site) =>
      JSON.stringify(site.block).includes("revert-layer"),
    )
  )
    return new Map();
  const winners = new Map<string, Selector[]>();
  for (const site of unlayered) {
    if (site.conditional) continue;
    const block = site.block;
    for (const declaration of [
      ...block.declarations,
      ...block.importantDeclarations,
    ]) {
      const name = propertyName(declaration);
      if (!name) continue;
      winners.set(name, [...(winners.get(name) ?? []), ...site.selectors]);
    }
  }
  const shadowed: Plan["shadowed"] = new Map();
  for (const site of sites) {
    if (site.layer === "") continue;
    const important = new Set(
      site.block.importantDeclarations.map(propertyName),
    );
    for (const declaration of site.block.declarations) {
      const name = propertyName(declaration);
      if (!name || important.has(name)) continue;
      const over = winners.get(name) ?? [];
      const beaten = site.selectors.every((target) =>
        over.some((winner) => covers(winner, target)),
      );
      if (!beaten) continue;
      if (!shadowed.has(site.key)) shadowed.set(site.key, new Set());
      shadowed.get(site.key)!.add(name);
    }
  }
  return shadowed;
}

/** Collects every `var(--name)` reference inside a value. */
function collectVars(value: unknown, into: Set<string>) {
  if (Array.isArray(value)) {
    for (const item of value) collectVars(item, into);
  } else if (value && typeof value === "object") {
    const node = value as {
      type?: string;
      value?: { name?: { ident?: string } };
    };
    if (node.type === "var" && node.value?.name?.ident)
      into.add(node.value.name.ident);
    for (const child of Object.values(value)) collectVars(child, into);
  }
}

/**
 * Drops custom properties nothing reads, repeating until none is left to
 * drop, and returns the names something reads. A script reads the names it builds.
 */
function dropUnusedProperties(rules: Rule[], words: Words): Set<string> {
  const sites = styleSites(rules);
  const named = [...words].filter((word) => word.startsWith("--"));
  const built = sites
    .flatMap(({ block }) => [
      ...block.declarations,
      ...block.importantDeclarations,
    ])
    .map(customName)
    .filter((name) => name !== undefined)
    .filter(builtProperties(words));
  for (;;) {
    const read = new Set([...named, ...built]);
    for (const site of sites) collectVars(site.block, read);
    walk(rules, (rule) => {
      if (!children(rule)) collectVars(rule, read);
    });
    let dropped = 0;
    for (const site of sites) {
      for (const list of ["declarations", "importantDeclarations"] as const) {
        const before = site.block[list].length;
        site.block[list] = site.block[list].filter((declaration) => {
          const name = customName(declaration);
          return !name || read.has(name);
        });
        dropped += before - site.block[list].length;
      }
    }
    if (!dropped) return read;
  }
}

/** Every string in a value, where keyframe names appear. */
function collectStrings(value: unknown, into: Set<string>) {
  if (typeof value === "string") into.add(value);
  else if (value && typeof value === "object")
    for (const child of Object.values(value)) collectStrings(child, into);
}

/** Drops unused `@keyframes` and `@property`, and every rule left empty. */
function dropUnusedAtRules(
  rules: Rule[],
  words: Words,
  read: ReadonlySet<string>,
): Rule[] {
  const strings = new Set<string>();
  const vars = new Set(read);
  for (const site of styleSites(rules)) {
    collectStrings(site.block, strings);
    for (const declaration of site.block.declarations) {
      const name = customName(declaration);
      if (name) vars.add(name);
    }
  }
  // Declarations inside a nested at-rule are a rule of their own.
  walk(rules, (rule) => {
    if (!children(rule) && rule.type !== "keyframes")
      collectStrings(rule, strings);
  });
  const keep = (list: Rule[]): Rule[] =>
    list.flatMap((rule): Rule[] => {
      if (rule.type === "keyframes") {
        const name = rule.value.name.value;
        return strings.has(name) || words.has(name) ? [rule] : [];
      }
      if (rule.type === "property")
        return vars.has(rule.value.name) ? [rule] : [];
      const inner = children(rule);
      if (!inner) return [rule];
      const nested = keep(inner);
      if (rule.type === "style") {
        const block = rule.value.declarations as Block;
        const empty =
          !block.declarations.length && !block.importantDeclarations.length;
        return empty && !nested.length ? [] : [withChildren(rule, nested)];
      }
      return nested.length ? [withChildren(rule, nested)] : [];
    });
  return keep(rules);
}
