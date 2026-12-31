// Solid's type names as Svelte's.

import {
  SyntaxKind,
  isFunctionTypeNode,
  isTypeQueryNode,
  isTypeReferenceNode,
  type FunctionTypeNode,
  type Node,
  type TypeReferenceNode,
} from "typescript/ast";
import { TypeFlags } from "typescript/sync";

import { refuse, textOf, typeOf, type Source } from "./source.ts";

/** Writes a nested type, and says which names the file has to import. */
export type TypePrinter = {
  source: Source;
  print: (node: Node) => string;
  need: (name: string, from: string) => string;
};

const ELEMENTS: Record<string, string> = {
  "JSX.AnchorHTMLAttributes": "HTMLAnchorAttributes",
  "JSX.ButtonHTMLAttributes": "HTMLButtonAttributes",
  "JSX.CanvasHTMLAttributes": "HTMLCanvasAttributes",
  "JSX.DialogHtmlAttributes": "HTMLDialogAttributes",
  "JSX.FormHTMLAttributes": "HTMLFormAttributes",
  "JSX.InputHTMLAttributes": "HTMLInputAttributes",
  "JSX.SelectHTMLAttributes": "HTMLSelectAttributes",
  "JSX.TextareaHTMLAttributes": "HTMLTextareaAttributes",
  "JSX.VideoHTMLAttributes": "HTMLVideoAttributes",
};

const GENERIC_ELEMENTS: Record<string, string> = {
  "JSX.HTMLAttributes": "HTMLAttributes",
  "JSX.SvgSVGAttributes": "SVGAttributes",
};

const CONTENT = "./src/content.ts";

const isElement = (node: Node, source: Source) =>
  isTypeReferenceNode(node) &&
  /^(JSX\.Element|SolidElement)$/.test(textOf(node, source));

const isAccessor = (node: Node, source: Source): node is TypeReferenceNode =>
  isTypeReferenceNode(node) && textOf(node.typeName, source) === "Accessor";

/** `() => T` reads a value; `() => void` is something to do. */
const isReader = (node: Node): node is FunctionTypeNode =>
  isFunctionTypeNode(node) &&
  node.parameters.length === 0 &&
  node.type.kind !== SyntaxKind.VoidKeyword;

/** A function that draws takes its values, not functions that read them. */
function snippetType(node: FunctionTypeNode, printer: TypePrinter): string {
  const { source, print } = printer;
  const values = node.parameters.map((parameter) => {
    const type = parameter.type;
    if (!type) return refuse(parameter, source, "a parameter without a type");
    const read = isAccessor(type, source)
      ? print(type.typeArguments![0]!)
      : isReader(type)
        ? print(type.type)
        : print(type);
    const name = textOf(parameter.name, source);
    return `${name}${parameter.questionToken ? "?" : ""}: ${read}`;
  });
  const snippet = printer.need("Snippet", "svelte");
  return values.length ? `${snippet}<[${values.join(", ")}]>` : snippet;
}

const isDrawing = (node: Node, source: Source): node is FunctionTypeNode =>
  isFunctionTypeNode(node) && isElement(node.type, source);

function referenceType(
  node: TypeReferenceNode,
  printer: TypePrinter,
): string | undefined {
  const { source, print, need } = printer;
  const name = textOf(node.typeName, source);
  const [first] = node.typeArguments ?? [];

  if (isElement(node, source)) return need("Content", CONTENT);
  if (ELEMENTS[name]) return need(ELEMENTS[name], "svelte/elements");
  if (GENERIC_ELEMENTS[name]) {
    const isOpen = Boolean(
      typeOf(first!, source).flags & TypeFlags.TypeParameter,
    );
    const element = print(first!) + (isOpen ? " & EventTarget" : "");
    return `${need(GENERIC_ELEMENTS[name], "svelte/elements")}<${element}>`;
  }
  if (name === "JSX.CSSProperties") return "string";
  if (name === "JSX.Ref") return `((el: ${print(first!)}) => void)`;
  if (name === "ParentProps") {
    const children = `{ children?: ${need("Snippet", "svelte")} }`;
    return first ? `${print(first)} & ${children}` : children;
  }
  if (name === "Omit")
    return `${need("Without", CONTENT)}<${node.typeArguments!.map((type) => print(type)).join(", ")}>`;
  if (name === "Accessor") return `(() => ${print(first!)})`;
  if (name === "Component")
    return first
      ? `${need("Component", "svelte")}<${print(first)}>`
      : need("Component", "svelte");
  if (name === "ComponentProps") {
    if (isTypeQueryNode(first!))
      return `${need("ComponentProps", "svelte")}<${print(first)}>`;
    const tag = textOf(first!, source);
    return `${need("SvelteHTMLElements", "svelte/elements")}[${tag}]`;
  }
  if (name.startsWith("JSX.")) return refuse(node, source, "a type of Solid's");
  return undefined;
}

/** The Svelte form of a type that Solid declares, or nothing for others. */
export function svelteType(
  node: Node,
  printer: TypePrinter,
): string | undefined {
  if (isDrawing(node, printer.source)) return snippetType(node, printer);
  if (isTypeReferenceNode(node)) return referenceType(node, printer);
  return undefined;
}
