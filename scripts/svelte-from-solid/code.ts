// Writes the TypeScript of one Svelte file from Solid nodes: the source text
// with the few names and calls that differ replaced. Markup inside code
// becomes a snippet of the block that surrounds it.

import {
  isBindingElement,
  isBlock,
  isCallExpression,
  isFunctionDeclaration,
  isIdentifier,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertySignatureDeclaration,
  isShorthandPropertyAssignment,
  isStringLiteral,
  isTypeLiteralNode,
  type CallExpression,
  type Expression,
  type Identifier,
  type Node,
  type ParameterDeclaration,
} from "typescript/ast";
import { SignatureKind, TypeFlags } from "typescript/sync";

import {
  isDomName,
  isDrawer,
  isDrawing,
  isFn,
  isMarkup,
  isPlain,
  refuse,
  textOf,
  typeOf,
  type Fn,
  type Source,
} from "./source.ts";
import { svelteType } from "./types.ts";

/** Where a name of the Solid module comes from in Svelte. */
export type Origin = {
  /** A module of the packages, or a path from packages/svelte. */
  from: string;
  /** What that module calls it; "*" for all of it. */
  imported: string;
  isType: boolean;
};

export type Names = Map<string, Origin>;

const EVENT = /^on[A-Z]/;
const RUNTIME = "./src/part.svelte.ts";
const DRAWS_ITSELF = new Set(["For", "Show", "Switch", "Match", "Repeat"]);

const GLOBAL_TYPE =
  /^(Array|Date|Element|HTML\w*|Intl|Map|Partial|Promise|Record|Set|SVG\w*)$/;

/** A property has a name but is no variable. */
const isMember = (node: Node) =>
  isPropertySignatureDeclaration(node) ||
  isPropertyAssignment(node) ||
  isShorthandPropertyAssignment(node);

/** `onOpenChange` beside `open`: whoever binds `open` hears of the change
 * without it, so here it is never required. */
function isBoundReport(node: Node, source: Source): boolean {
  if (!isPropertySignatureDeclaration(node) || node.postfixToken) return false;
  const name = textOf(node.name, source).match(/^on([A-Z]\w*)Change$/)?.[1];
  if (!name || !isTypeLiteralNode(node.parent)) return false;
  const state = name[0]!.toLowerCase() + name.slice(1);
  return node.parent.members.some(
    (member) =>
      isPropertySignatureDeclaration(member) &&
      textOf(member.name, source) === state,
  );
}

const isSolidModule = (from: string) =>
  from === "solid-js" || from === "@solidjs/web";

function isTopLevel(node: Node): boolean {
  for (let up = node.parent; up; up = up.parent)
    if (isBlock(up) || isFn(up) || isFunctionDeclaration(up)) return false;
  return true;
}

export class Code {
  readonly source: Source;
  readonly names: Names;
  readonly used = new Map<string, Origin>();

  /** Snippets waiting for the end of the block they belong to. */
  protected blocks: string[][] = [[]];
  /** Local names that are snippets here. */
  protected readonly snippets = new Set<string>();
  /** The functions of the script around the node being printed. */
  private callbacks: Node[] = [];

  /** Parameters that were read as functions in Solid, and are values here. */
  private readonly values = new Set<number>();
  /** Variables with another name here. */
  private readonly renames = new Map<number, string>();
  private readonly taken = new Set<string>();
  private ids = 0;

  constructor(source: Source, names: Names) {
    this.source = source;
    this.names = names;
  }

  /** Draws a node as markup; the subclass that knows markup has it. */
  protected draw(node: Expression): string {
    return refuse(node, this.source, "markup in a module without parts");
  }

  /** Declares a function that draws, taking the values `own` first. */
  protected drawFn(node: Fn, _own: string[]): string {
    return refuse(node, this.source, "markup in a module without parts");
  }

  need = (name: string, from: string, isType = true): string => {
    this.used.set(name, { from, imported: name, isType });
    return name;
  };

  /** A function of the runtime, renamed where the module has its own. */
  runtime = (name: string) => {
    const isTaken = new RegExp(`\\b(const|let|function) ${name}\\b`).test(
      this.source.file.text,
    );
    const own = isTaken ? `${name}Of` : name;
    this.used.set(own, { from: RUNTIME, imported: name, isType: false });
    return own;
  };

  /** A name no other snippet or variable of the file has. */
  fresh(wish: string): string {
    const text = this.source.file.text;
    let name = wish;
    for (let n = 2; this.taken.has(name); n += 1) name = `${wish}${n}`;
    while (new RegExp(`(const|let|function|as) \\{?\\s*${name}\\b`).test(text))
      name = `${name}View`;
    this.taken.add(name);
    return name;
  }

  text = (node: Node) => textOf(node, this.source);

  /** The node as Svelte's TypeScript. */
  print = (node: Node): string => this.replace(node) ?? this.copy(node);

  /** The text of the node, with what is inside it printed. */
  private copy(node: Node): string {
    const { file } = this.source;
    let out = "";
    let at = node.getStart(file);
    node.forEachChild((child) => {
      const start = child.getStart(file);
      if (start < at) return;
      out += file.text.slice(at, start) + this.print(child);
      at = child.end;
    });
    return out + file.text.slice(at, node.end);
  }

  private replace(node: Node): string | undefined {
    if (isBoundReport(node, this.source))
      return this.copy(node).replace(":", "?:");
    const type = svelteType(node, this);
    if (type !== undefined) return type;
    if (isMarkup(node)) return this.hoist(node as Expression);
    if (isFn(node)) return this.printFn(node);
    if (isCallExpression(node)) return this.printCall(node);
    if (isPropertyAccessExpression(node) && EVENT.test(this.text(node.name)))
      return this.printEvent(node.expression, node.name);
    if (isShorthandPropertyAssignment(node)) {
      const name = this.text(node.name);
      const value = this.printName(node.name as Identifier);
      return value === name ? name : `${name}: ${value}`;
    }
    if (isIdentifier(node)) return this.printName(node);
    return undefined;
  }

  private printEvent(owner: Expression, name: Node): string {
    const event = this.text(name);
    const own = isDomName(name, this.source) ? event.toLowerCase() : event;
    const { file } = this.source;
    const dot = file.text.slice(owner.end, name.getStart(file));
    return `${this.print(owner)}${dot}${own}`;
  }

  /** A function that draws becomes a snippet, and is named instead. */
  private printFn(node: Fn): string {
    const isDrawn = isDrawing(node, this.source) || this.isAskedToDraw(node);
    if (isDrawn) return this.filled(node, (own) => this.drawFn(node, own));
    this.callbacks.push(node);
    const printed = this.copy(node);
    this.callbacks.pop();
    return printed;
  }

  /** Whether what takes the function wants markup, and gets plain text. */
  private isAskedToDraw(node: Fn): boolean {
    if (isBlock(node.body) || !isPlain(node.body, this.source)) return false;
    const { checker } = this.source;
    const wanted = checker.getContextualType(node);
    if (!wanted) return false;
    const type = checker.getNonNullableType(wanted);
    return checker
      .getSignaturesOfType(type, SignatureKind.Call)
      .some((call) => {
        const result = checker.getReturnTypeOfSignature(call);
        const isUnion = Boolean(result.flags & TypeFlags.Union);
        return (
          isUnion && /^(JSX\.)?Element$/.test(checker.typeToString(result))
        );
      });
  }

  /** A snippet cannot see the values of a callback it is written in, so it
   * takes them: `filled` hands it those that `node` reads. */
  private filled(node: Node, declare: (own: string[]) => string): string {
    const outer = this.outerValues(node);
    const { checker } = this.source;
    const typed = [...outer].map(
      ([name, declared]) =>
        `${name}: ${this.written(checker.typeToString(typeOf(declared, this.source)))}`,
    );

    const callbacks = this.callbacks;
    this.callbacks = [];
    const snippet = declare(typed);
    this.callbacks = callbacks;
    if (outer.size === 0) return snippet;
    return `${this.runtime("fill")}(${[snippet, ...outer.keys()].join(", ")})`;
  }

  /** The names in `node` that a callback around it declares. */
  private outerValues(node: Node): Map<string, Node> {
    const found = new Map<string, Node>();
    const isIn = (inner: Node, outer: Node) =>
      inner.pos >= outer.pos && inner.end <= outer.end;
    const visit = (inner: Node) => {
      if (isIdentifier(inner)) {
        const declared = this.declarationOf(inner);
        const isOuter =
          declared &&
          !isIn(declared, node) &&
          this.callbacks.some((callback) => isIn(declared, callback));
        if (isOuter) found.set(this.text(inner), inner);
      }
      inner.forEachChild(visit);
    };
    if (this.callbacks.length > 0) visit(node);
    return found;
  }

  /** A type as TypeScript prints it, with the names of the module in reach. A
   * name the module does not have cannot be written, so it is `any`. */
  written(type: string): string {
    const words = type.match(/\b[A-Z]\w+/g) ?? [];
    const isKnown = words.every(
      (word) => this.names.has(word) || GLOBAL_TYPE.test(word),
    );
    if (!isKnown) return "any";
    for (const word of words)
      if (this.names.has(word)) this.used.set(word, this.names.get(word)!);
    return type;
  }

  private printCall(node: CallExpression): string | undefined {
    const callee = node.expression;
    if (!isIdentifier(callee)) return undefined;
    if (node.arguments.length === 0 && this.isValue(callee))
      return this.text(callee);
    if (isDrawer(callee, this.source)) {
      const snippet = this.printName(callee);
      if (node.arguments.length === 0) return snippet;
      const values = node.arguments.map((value) => this.print(value));
      return `${this.runtime("fill")}(${[snippet, ...values].join(", ")})`;
    }

    const name = this.text(callee);
    const isSolids = isSolidModule(this.names.get(name)?.from ?? "");
    if (!isSolids) return undefined;
    if (name === "createUniqueId") return this.uniqueId();
    if (name === "children") return this.print(node.arguments[0]!);
    if (name === "omit") return this.printOmit(node);
    return undefined;
  }

  private uniqueId(): string {
    this.ids += 1;
    return this.ids === 1 ? "$props.id()" : `\`\${uid}-${this.ids}\``;
  }

  /** The names of events that an element takes are lower case here. */
  private printOmit(node: CallExpression): string {
    const [props, ...names] = node.arguments;
    const type = typeOf(props!, this.source);
    const printed = names.map((name) => {
      if (!isStringLiteral(name) || !EVENT.test(name.text))
        return this.print(name);
      const paths = (type.getProperty(name.text)?.declarations ?? []).map(
        ({ path }) => String(path),
      );
      const isDom =
        paths.length > 0 && paths.every((p) => p.includes("@solidjs/web"));
      return JSON.stringify(isDom ? name.text.toLowerCase() : name.text);
    });
    return `${this.runtime("omit")}(${[this.print(props!), ...printed].join(", ")})`;
  }

  /** Marks a parameter that Solid hands over as a function to read it. */
  markValue(name: Node): void {
    const symbol = this.source.checker.getSymbolAtLocation(name);
    if (symbol) this.values.add(symbol.id);
  }

  /** Prints the variable `name` declares as `own`, wherever it is read. */
  rename(name: Node, own: string): void {
    const symbol = this.source.checker.getSymbolAtLocation(name);
    if (symbol) this.renames.set(symbol.id, own);
  }

  /** The variable a name reads. */
  private symbolOf(name: Node) {
    const { checker } = this.source;
    return isShorthandPropertyAssignment(name.parent)
      ? checker.getShorthandAssignmentValueSymbol(name.parent)
      : checker.getSymbolAtLocation(name);
  }

  protected isValue(name: Node): boolean {
    if (this.values.size === 0) return false;
    const symbol = this.symbolOf(name);
    return symbol !== undefined && this.values.has(symbol.id);
  }

  private printName(node: Identifier): string {
    const name = this.text(node);
    const symbol = this.renames.size > 0 ? this.symbolOf(node) : undefined;
    const renamed = symbol && this.renames.get(symbol.id);
    if (renamed) return renamed;
    if (this.isValue(node) && !isBindingElement(node.parent))
      return `() => ${name}`;
    this.noteUse(name, node);
    return name;
  }

  /** Remembers a name of the module, unless a local one hides it. */
  noteUse(name: string, node: Node): void {
    const origin = this.names.get(name);
    if (!origin || this.used.has(name) || !this.isOfModule(node)) return;
    if (!isSolidModule(origin.from)) this.used.set(name, origin);
    else if (!DRAWS_ITSELF.has(name)) this.runtime(name);
  }

  private isOfModule(node: Node): boolean {
    const declaration = this.declarationOf(node);
    return declaration !== undefined && isTopLevel(declaration);
  }

  /** Where this module declares the variable that a name stands for. */
  protected declarationOf(node: Node): Node | undefined {
    const { checker, file } = this.source;
    const symbol = isShorthandPropertyAssignment(node.parent)
      ? checker.getShorthandAssignmentValueSymbol(node.parent)
      : checker.getSymbolAtLocation(node);
    for (const handle of symbol?.declarations ?? []) {
      if (String(handle.path) !== String(file.path)) continue;
      const declaration = handle.resolve();
      if (declaration && !isMember(declaration)) return declaration;
    }
    return undefined;
  }

  /** Whether the parameter is a function that only reads a value. */
  isAccessor(parameter: ParameterDeclaration): boolean {
    const { checker } = this.source;
    const type = typeOf(parameter.name, this.source);
    const calls = checker.getSignaturesOfType(type, SignatureKind.Call);
    if (calls.length !== 1 || calls[0]!.parameters.length > 0) return false;
    const result = checker.getReturnTypeOfSignature(calls[0]!);
    return !(result.flags & TypeFlags.Void);
  }

  /** Turns markup into a snippet of the block, and gives its name. */
  hoist(node: Expression, wish = "view"): string {
    return this.filled(node, (own) => {
      const name = this.fresh(wish);
      this.declare(name, own.join(", "), () => this.draw(node));
      return name;
    });
  }

  /** Writes a snippet at the end of the block, after what it draws. */
  declare(name: string, parameters: string, draw: () => string): void {
    const body = this.block(draw);
    this.blocks
      .at(-1)!
      .push(`{#snippet ${name}(${parameters})}${body}{/snippet}`);
  }

  /** Draws a block, with the snippets that its code needed. */
  block(draw: () => string): string {
    this.blocks.push([]);
    const markup = draw();
    return this.blocks.pop()!.join("") + markup;
  }
}
