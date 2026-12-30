// Fails when the order of the sheets decides a look: when rules from two part
// sheets set one property of an element with equal weight and different values.
// A bundler picks that order, so the element would change from app to app. Give
// one of the rules more weight, or let the parts agree on a custom property.
//
// Reads the elements of every built page, so run `bun run build` first.

import { globSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join } from "node:path";

import { chromium, type Page } from "playwright";

import { DIST, fileFor, serve } from "./built-site.ts";

const THEME = join(import.meta.dirname, "../packages/theme/src");
/** These paint no part: they set tokens and elements, or only list sheets. */
const NOT_PARTS = new Set(
  "index tailwind components fonts theme-fonts themes tokens base scheme".split(
    " ",
  ),
);

type Tie = { pair: string; element: string; property: string; why: string };

/** The ties among the elements of the open page. Runs in the page. */
function findTies(sheets: Record<string, string>): Tie[] {
  type Rule = {
    sheet: string;
    layer: string;
    selector: string;
    weight: number;
    values: Map<string, string>;
  };

  /** The parts of a list, cut at the commas outside brackets. */
  function split(list: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let start = 0;
    for (let at = 0; at < list.length; at++) {
      if ("([".includes(list[at]!)) depth++;
      if (")]".includes(list[at]!)) depth--;
      if (list[at] !== "," || depth > 0) continue;
      parts.push(list.slice(start, at));
      start = at + 1;
    }
    return [...parts, list.slice(start)].map((part) => part.trim());
  }

  function closingBracket(text: string, from: number): number {
    let depth = 1;
    let at = from;
    for (; depth > 0 && at < text.length; at++) {
      if (text[at] === "(") depth++;
      if (text[at] === ")") depth--;
    }
    return at;
  }

  const ID = 10_000;
  const CLASS = 100;
  const FUNCTION = /:([\w-]+)\(/;

  /** The specificity of a selector as one number: ids, classes, types. */
  function weigh(selector: string): number {
    let weight = 0;
    let rest = selector;

    for (let hit = FUNCTION.exec(rest); hit; hit = FUNCTION.exec(rest)) {
      const open = hit.index + hit[0].length;
      const end = closingBracket(rest, open);
      if (["is", "not", "has"].includes(hit[1]!))
        weight += Math.max(...split(rest.slice(open, end - 1)).map(weigh));
      else if (hit[1] !== "where") weight += CLASS;
      rest = rest.slice(0, hit.index) + rest.slice(end);
    }

    const count = (pattern: RegExp, worth: number) => {
      rest = rest.replace(pattern, () => {
        weight += worth;
        return "";
      });
    };
    count(/\[[^\]]*\]/g, CLASS);
    count(/::[\w-]+/g, 1);
    count(/[:.][\w-]+/g, CLASS);
    count(/#[\w-]+/g, ID);
    count(/[a-zA-Z][\w-]*/g, 1);
    return weight;
  }

  const rules: Rule[] = [];

  function add(
    style: CSSStyleDeclaration,
    selectors: string[],
    sheet: string,
    layer: string,
  ) {
    const values = new Map(
      Array.from(style, (name) => [
        name,
        style.getPropertyValue(name) + style.getPropertyPriority(name),
      ]),
    );
    if (!values.size) return;
    for (const selector of selectors)
      rules.push({ sheet, layer, selector, weight: weigh(selector), values });
  }

  /** A nested selector written out, as the browser weighs it. */
  function unnest(selector: string, parent: string): string {
    if (!parent) return selector;
    const outer = `:is(${parent})`;
    return selector.includes("&")
      ? selector.replaceAll("&", outer)
      : `${outer} ${selector}`;
  }

  function collect(
    list: CSSRuleList,
    sheet: string,
    layer: string,
    parent: string,
  ) {
    for (const rule of list) {
      if (rule instanceof CSSStyleRule) {
        const selectors = split(rule.selectorText).map((one) =>
          unnest(one, parent),
        );
        add(rule.style, selectors, sheet, layer);
        collect(rule.cssRules, sheet, layer, selectors.join(", "));
      } else if (rule instanceof CSSLayerBlockRule) {
        collect(rule.cssRules, sheet, `${layer}.${rule.name}`, parent);
      } else if (rule instanceof CSSNestedDeclarations) {
        add(rule.style, split(parent), sheet, layer);
      } else if (rule instanceof CSSMediaRule) {
        if (matchMedia(rule.conditionText).matches)
          collect(rule.cssRules, sheet, layer, parent);
      } else if (rule instanceof CSSGroupingRule) {
        collect(rule.cssRules, sheet, layer, parent);
      }
    }
  }

  for (const [name, text] of Object.entries(sheets)) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    collect(sheet.cssRules, name, "", "");
  }

  const PSEUDO_ELEMENT = /::[\w-]+(\([^)]*\))?$/;
  const STATE = /:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g;

  /** The heaviest rules of each element, for a property in a state. */
  const heaviest = new Map<Element, Map<string, Rule[]>>();
  for (const rule of rules) {
    const pseudo = PSEUDO_ELEMENT.exec(rule.selector)?.[0] ?? "";
    const states = rule.selector.match(STATE)?.join("") ?? "";
    const host = rule.selector.slice(0, rule.selector.length - pseudo.length);
    // No element is hovered here, so a state counts as met.
    const met = (host || "*").replaceAll(STATE, ":not(#_)");
    if (!CSS.supports(`selector(${met})`)) continue;

    for (const element of document.querySelectorAll(met)) {
      const held = heaviest.get(element) ?? new Map<string, Rule[]>();
      heaviest.set(element, held);
      for (const property of rule.values.keys()) {
        const key = [rule.layer, pseudo, states, property].join("|");
        const top = held.get(key) ?? [];
        const weight = top[0]?.weight ?? -1;
        if (rule.weight > weight) held.set(key, [rule]);
        else if (rule.weight === weight) top.push(rule);
      }
    }
  }

  /** The rules that decide a property in a state, those without one included. */
  function deciding(held: Map<string, Rule[]>, key: string): Rule[] {
    const [layer, pseudo, states, property] = key.split("|");
    const top = held.get(key)!;
    if (!states) return top;

    const always = held.get([layer, pseudo, "", property].join("|")) ?? [];
    return always[0]?.weight === top[0]!.weight ? [...always, ...top] : top;
  }

  const ties = new Map<string, Tie>();
  for (const [element, held] of heaviest)
    for (const key of held.keys()) {
      const top = deciding(held, key);
      const property = key.split("|").at(-1)!;
      // The last rule of a sheet stands for the sheet.
      const bySheet = new Map(top.map((rule) => [rule.sheet, rule]));
      const last = [...bySheet.values()];
      const values = new Set(last.map((rule) => rule.values.get(property)));
      if (values.size < 2) continue;

      const pair = last
        .map((rule) => rule.sheet)
        .sort()
        .join(" and ");
      const name =
        element.getAttribute("data-slot") ?? element.tagName.toLowerCase();
      const why = last
        .map((rule) => `${rule.selector} { ${rule.values.get(property)} }`)
        .join("\n    ");
      ties.set(pair + name + key, { pair, element: name, property, why });
    }
  return [...ties.values()];
}

const partSheets = Object.fromEntries(
  globSync("*.css", { cwd: THEME })
    .filter((file) => !NOT_PARTS.has(basename(file, ".css")))
    .map((file) => [file, readFileSync(join(THEME, file), "utf8")]),
);

const only = new RegExp(process.argv[2] ?? "");
/** A page that only sends the reader on has nothing to look at. */
function isRedirect(path: string): boolean {
  return /http-equiv="?refresh/i.test(readFileSync(fileFor(path)!, "utf8"));
}

const paths = globSync("**/index.html", { cwd: DIST })
  .map((file) => `/${dirname(file)}/`.replace("/./", "/"))
  .filter((path) => only.test(path) && !isRedirect(path));
if (!paths.length) throw new Error(`No built page matches ${only} in ${DIST}`);

const found = new Map<string, Tie & { path: string }>();

async function readPage(page: Page, url: string): Promise<Tie[]> {
  await page.goto(url, { waitUntil: "load" });
  return page.evaluate(findTies, partSheets);
}

const server = await serve();
const browser = await chromium.launch({ args: ["--disable-3d-apis"] });
const queue = [...paths];
await Promise.all(
  Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    for (let path = queue.shift(); path; path = queue.shift()) {
      const ties = await readPage(page, server.origin + path);
      for (const tie of ties)
        found.set(tie.pair + tie.element + tie.property, { ...tie, path });
    }
  }),
);
await browser.close();
server.close();

for (const { pair, element, property, why, path } of found.values())
  console.error(
    `${pair} tie on ${property} of ${element}, on ${path}\n    ${why}`,
  );
console.log(`sheet-ties: ${paths.length} pages, ${found.size} ties`);
process.exit(found.size ? 1 : 0);
