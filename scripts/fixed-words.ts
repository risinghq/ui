// Fails when a part says a word of its own that an app could not change. The
// words live in packages/ui/src/words.ts, and a part reads them with useWords.

import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { parseSync } from "vite";

type Node = { type: string; start: number; [key: string]: unknown };

const ROOT = join(import.meta.dirname, "..");
const PARTS = ["solid", "react", "vue"].map(
  (adapter) => `packages/${adapter}/src/**/*.{ts,tsx}`,
);

/** The pages of the kit's own site, and the drawing tools, which take all
 * their words as one `labels` object. */
const EXEMPT =
  /\/(?:docs|words)\.tsx?$|\/(?:canvas|flow|board|lanes|run-card)[-./]/;

const SPOKEN = new Set(["aria-label", "alt", "placeholder", "title"]);
const WORD = /[A-Za-z]{2}/;
const SENTENCE = /^[A-Z][a-z]+(?![a-z+])/;

const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null && "type" in value;

const sentence = (text: string) => (SENTENCE.test(text) ? text : "");

/** What a string or a template says, without the values put in it. */
function said(value: unknown): string {
  if (!isNode(value)) return "";
  if (value.type === "JSXExpressionContainer") return said(value.expression);
  if (value.type === "Literal")
    return typeof value.value === "string" ? value.value : "";
  if (value.type !== "TemplateLiteral") return "";
  const quasis = value.quasis as { value: { raw: string } }[];
  return quasis.map((quasi) => quasi.value.raw).join("");
}

/** The text a node would put in front of a reader. */
function spoken(node: Node): string {
  switch (node.type) {
    case "JSXText":
      return String(node.value).trim();
    case "JSXAttribute": {
      const { name } = node.name as { name: string };
      return SPOKEN.has(name) ? said(node.value) : "";
    }
    case "Property": {
      const { value: name } = node.key as { value?: string };
      return name && SPOKEN.has(name) ? said(node.value) : "";
    }
    case "LogicalExpression":
      return sentence(said(node.right));
    case "ConditionalExpression":
      return sentence(said(node.consequent)) || sentence(said(node.alternate));
    case "AssignmentPattern":
      return sentence(said(node.right));
    case "ArrowFunctionExpression":
      return sentence(said(node.body));
    default:
      return "";
  }
}

function faultsIn(file: string): string[] {
  const code = readFileSync(join(ROOT, file), "utf8");
  const faults: string[] = [];

  const visit = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!isNode(value)) return;

    const text = spoken(value);
    if (WORD.test(text)) {
      const line = code.slice(0, value.start).split("\n").length;
      faults.push(`${file}:${line}: ${text}`);
    }
    Object.values(value).forEach(visit);
  };
  visit(parseSync(file, code).program);
  return faults;
}

const faults = globSync(PARTS, { cwd: ROOT })
  .filter((file) => !EXEMPT.test(file))
  .toSorted()
  .flatMap(faultsIn);

if (faults.length > 0) {
  console.error("Words an app cannot change; add them to words.ts:");
  for (const fault of faults) console.error(`  ${fault}`);
  process.exit(1);
}
console.log("fixed-words: every word the parts say comes from words.ts");
