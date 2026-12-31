// Draws Solid's JSX as Svelte markup.

import {
  SyntaxKind,
  isArrayLiteralExpression,
  isAsExpression,
  isBinaryExpression,
  isBlock,
  isCallExpression,
  isConditionalExpression,
  isExpressionStatement,
  isFunctionDeclaration,
  isIdentifier,
  isIfStatement,
  isJsxAttribute,
  isJsxElement,
  isJsxExpression,
  isJsxFragment,
  isJsxSpreadAttribute,
  isJsxText,
  isNonNullExpression,
  isObjectLiteralExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isReturnStatement,
  isSpreadAssignment,
  isStringLiteral,
  isTypeReferenceNode,
  isVariableStatement,
  type BinaryExpression,
  type CallExpression,
  type ConditionalExpression,
  type Expression,
  type FunctionDeclaration,
  type JsxAttribute,
  type JsxAttributeLike,
  type JsxChild,
  type JsxElement,
  type JsxSelfClosingElement,
  type Node,
  type ParameterDeclaration,
  type PropertyAssignment,
  type Statement,
} from "typescript/ast";
import {
  SignatureKind,
  SymbolFlags,
  TypeFlags,
  type Type,
} from "typescript/sync";

import { Code } from "./code.ts";
import {
  bare,
  canBeBoolean,
  canBePrimitive,
  hasMarkup,
  isDomProp,
  isFn,
  isPlain,
  isPrimitive,
  drawsMarkup,
  isDrawer,
  isDrawing,
  refuse,
  some,
  typeOf,
  type Fn,
} from "./source.ts";

type Element = JsxElement | JsxSelfClosingElement;

/** Holds text alone, so a snippet cannot draw inside. */
const TEXT_ONLY = /^(textarea|title)$/;
const VOID = /^(area|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const BOOLEAN =
  /^(allowfullscreen|async|autofocus|autoplay|checked|controls|default|defaultchecked|defer|disabled|hidden|indeterminate|inert|loop|multiple|muted|novalidate|open|playsinline|readonly|required|reversed|selected)$/i;

/** Attributes Svelte writes under another name. Its `selected` on an option is
 * the attribute, which Solid calls `defaultSelected`. */
const RENAMED: Record<string, string> = { defaultSelected: "selected" };

/** Names a row's place where its part does not. */
const PLACE = "place";

const isNothing = (node: Expression) =>
  /^(null|undefined|false|true)$/.test(
    node.kind === SyntaxKind.Identifier
      ? ((node as { text?: string }).text ?? "")
      : node.kind === SyntaxKind.NullKeyword
        ? "null"
        : node.kind === SyntaxKind.FalseKeyword
          ? "false"
          : node.kind === SyntaxKind.TrueKeyword
            ? "true"
            : "",
  );

/** JSX text as it prints: line breaks and the space around them are not. */
function lineText(text: string): string {
  const lines = text.split("\n");
  const last = lines.length - 1;
  return lines
    .map((line, i) => {
      const start = i === 0 ? line : line.trimStart();
      return i === last ? start : start.trimEnd();
    })
    .filter(Boolean)
    .join(" ");
}

export class Markup extends Code {
  /** What the script does after its own statements. */
  readonly tail: string[] = [];

  protected override draw(node: Expression): string {
    return this.markup(node);
  }

  protected override drawFn(node: Fn, own: string[]): string {
    const name = this.fresh("view");
    this.snippet(name, node, own);
    return name;
  }

  /** Declares a function that draws as a snippet of the block. */
  snippet(name: string, node: Fn, own: string[] = []): void {
    const parameters = node.parameters.map((p) => this.parameter(p, true));
    const all = [...own, ...parameters].join(", ");
    this.declare(name, all, () => this.body(node.body));
  }

  /** A parameter of a snippet. One that Solid reads by a call is a value. */
  private parameter(node: ParameterDeclaration, isTyped: boolean): string {
    const { checker } = this.source;
    const name = this.text(node.name);
    const isAccessor = this.isAccessor(node);
    if (isAccessor) this.markValue(node.name);
    if (!isTyped) return name;

    if (node.type && !isAccessor)
      return `${name}${node.questionToken ? "?" : ""}: ${this.print(node.type)}`;
    const type = typeOf(node.name, this.source);
    const [call] = isAccessor
      ? checker.getSignaturesOfType(type, SignatureKind.Call)
      : [];
    const read = call ? checker.getReturnTypeOfSignature(call) : type;
    return `${name}: ${this.written(checker.typeToString(read))}`;
  }

  /** The body of a function that draws. */
  body(node: Node): string {
    return isBlock(node)
      ? this.statements([...node.statements])
      : this.markup(node as Expression);
  }

  /** Constants, early returns and the last return of a function that draws. */
  private statements([first, ...rest]: Statement[]): string {
    if (!first) return "";
    if (isReturnStatement(first))
      return first.expression ? this.markup(first.expression) : "";
    if (isIfStatement(first)) return this.earlyReturn(first, rest);
    if (isVariableStatement(first))
      return this.constants(first) + this.statements(rest);
    return refuse(first, this.source, "a statement inside markup");
  }

  earlyReturn(node: Node, rest: Statement[]): string {
    if (!isIfStatement(node) || node.elseStatement)
      return refuse(node, this.source, "a branch that does not return");
    const then = node.thenStatement;
    const returned = isBlock(then) ? [...then.statements] : [then];
    const shown = this.block(() => this.statements(returned));
    const otherwise = this.block(() => this.statements(rest));
    return `{#if ${this.print(node.expression)}}${shown}{:else}${otherwise}{/if}`;
  }

  private constants(node: Statement): string {
    if (!isVariableStatement(node))
      return refuse(node, this.source, "a statement inside markup");
    return node.declarationList.declarations
      .map((declaration) => {
        const name = this.text(declaration.name);
        const value = declaration.initializer!;
        if (isFn(value) && drawsMarkup(value.body)) {
          this.snippets.add(name);
          this.snippet(name, value);
          return "";
        }
        const type = declaration.type
          ? `: ${this.print(declaration.type)}`
          : "";
        return `{const ${name}${type} = $derived(${this.print(value)})}`;
      })
      .join("");
  }

  /** Any value in a place where markup goes. */
  markup(given: Expression): string {
    const node = bare(given);
    if (isJsxFragment(node)) return this.children(node.children);
    if (isJsxElement(node) || node.kind === SyntaxKind.JsxSelfClosingElement)
      return this.element(node as Element);
    if (isNothing(node)) return "";
    if (isStringLiteral(node)) return `{${this.text(node)}}`;
    if (isConditionalExpression(node) && !isPlain(node, this.source))
      return this.either(
        this.print(node.condition),
        () => this.markup(node.whenTrue),
        () => this.markup(node.whenFalse),
      );
    if (isBinaryExpression(node) && !isPlain(node, this.source))
      return this.choice(node);
    if (isArrayLiteralExpression(node))
      return node.elements.map((item) => this.markup(item)).join("");
    if (isCallExpression(node)) return this.call(node);
    if (isIdentifier(node) && this.snippets.has(this.text(node)))
      return `{@render ${this.text(node)}()}`;
    return this.value(node);
  }

  private either(test: string, then: () => string, other: () => string) {
    const otherwise = this.block(other);
    const branch = otherwise ? `{:else}${otherwise}` : "";
    return `{#if ${test}}${this.block(then)}${branch}{/if}`;
  }

  private choice(node: BinaryExpression): string {
    const left = this.print(node.left);
    const operator = node.operatorToken.kind;
    if (operator === SyntaxKind.AmpersandAmpersandToken)
      return this.either(
        left,
        () => this.markup(node.right),
        () => "",
      );
    if (operator === SyntaxKind.QuestionQuestionToken && !isFn(bare(node.left)))
      return this.either(
        `(${this.isThere(node.left) ?? left}) != null`,
        () => this.markup(node.left),
        () => this.markup(node.right),
      );
    if (operator === SyntaxKind.BarBarToken)
      return this.either(
        left,
        () => this.markup(node.left),
        () => this.markup(node.right),
      );
    return this.value(node);
  }

  /** `props.children` for `props.children?.(…)`: a snippet draws, and gives
   * nothing back to test. */
  private isThere(given: Expression): string | undefined {
    const node = bare(given);
    if (!isCallExpression(node) || !this.isDrawnProp(bare(node.expression)))
      return undefined;
    return this.print(node.expression);
  }

  private value(node: Expression): string {
    return isPlain(node, this.source)
      ? `{${this.print(node)}}`
      : `{@render ${this.need("draw", "./src/Draw.svelte", false)}(${this.print(node)})}`;
  }

  private call(node: CallExpression): string {
    const callee = bare(node.expression);
    const name = this.text(callee);
    const [first] = node.arguments;

    if (name === "untrack" && isFn(first) && hasMarkup(first))
      return this.body(first.body);
    if (this.isValue(callee) && !node.arguments.length) return this.value(node);
    if (isPropertyAccessExpression(callee) && this.text(callee.name) === "map")
      if (isFn(first) && drawsMarkup(first.body))
        return this.each(this.print(callee.expression), first, "");
    if (isPlain(node, this.source)) return this.value(node);
    const isSnippet = this.snippets.has(name) || isDrawer(callee, this.source);
    if (isSnippet || this.isDrawnProp(callee)) return this.render(node, callee);
    return this.value(node);
  }

  /** Whether the function is one of the part's props, so a snippet here. */
  private isDrawnProp(callee: Expression): boolean {
    if (isIdentifier(callee)) return false;
    const { checker } = this.source;
    const type = checker.getNonNullableType(typeOf(callee, this.source));
    const [call] = checker.getSignaturesOfType(type, SignatureKind.Call);
    if (!call) return false;
    return checker
      .typeToString(checker.getReturnTypeOfSignature(call))
      .includes("Element");
  }

  private render(node: CallExpression, callee: Expression): string {
    const optional = node.questionDotToken ? "?." : "";
    const certain = isNonNullExpression(node.expression) ? "!" : "";
    const values = node.arguments.map((value) => this.argument(value));
    return `{@render ${this.print(callee)}${certain}${optional}(${values.join(", ")})}`;
  }

  /** An argument of a snippet, which takes the value and not its reader. */
  private argument(node: Expression): string {
    const { checker } = this.source;
    if (isFn(node) && node.parameters.length === 0 && !isBlock(node.body))
      return this.print(node.body);
    const own = bare(node);
    if (isIdentifier(own) && this.isValue(own))
      return this.text(own) + this.valueType(node);
    const wanted = checker.getContextualType(node);
    const [call] = wanted
      ? checker.getSignaturesOfType(wanted, SignatureKind.Call)
      : [];
    const isReader =
      call &&
      call.parameters.length === 0 &&
      !(checker.getReturnTypeOfSignature(call).flags & TypeFlags.Void);
    return isReader ? `${this.print(node)}()` : this.print(node);
  }

  /** `as T` for a value whose reader is given `as Accessor<T>`. */
  private valueType(node: Expression): string {
    if (!isAsExpression(node) || !isTypeReferenceNode(node.type)) return "";
    const [type] = node.type.typeArguments ?? [];
    return type ? ` as ${this.print(type)}` : "";
  }

  children(nodes: readonly JsxChild[]): string {
    const drawn = nodes
      .map((node) => {
        if (isJsxText(node))
          return lineText(node.getFullText(this.source.file));
        if (!isJsxExpression(node)) return this.markup(node as Expression);
        return node.expression ? this.markup(node.expression) : "";
      })
      .join("");
    // Svelte drops the space at either end, where JSX keeps it.
    return drawn.replace(/^ +/, '{" "}').replace(/ +$/, '{" "}');
  }

  // Elements

  element(node: Element, isRoot = false): string {
    const opening = isJsxElement(node) ? node.openingElement : node;
    const children = isJsxElement(node) ? node.children : [];
    const tag = this.text(opening.tagName);
    const attributes = [...opening.attributes.properties];
    const isSolids = /^(solid-js|@solidjs\/web)$/.test(
      this.names.get(tag)?.from ?? "",
    );

    if (isSolids) return this.flow(node, tag, attributes, children);
    if (this.isContext(opening.tagName))
      return this.context(tag, opening.tagName, attributes, children, isRoot);
    if (/^[a-z][\w-]*$/.test(tag))
      return this.intrinsic(tag, attributes, children);
    return this.component(opening.tagName, tag, attributes, children);
  }

  private isContext(tag: Node): boolean {
    const type = this.source.checker.typeToString(typeOf(tag, this.source));
    return /^Context(ProviderComponent)?</.test(type);
  }

  private context(
    tag: string,
    name: Node,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
    isRoot: boolean,
  ): string {
    this.noteUse(tag, name);
    const value = this.print(this.attribute(attributes, "value")!);
    if (isRoot) {
      this.tail.push(`${this.runtime("provideContext")}(${tag}, ${value});`);
      return this.children(children);
    }
    this.used.set("Provided", {
      from: "./src/Provided.svelte",
      imported: "default",
      isType: false,
    });
    return `<Provided context={${tag}} value={${value}}>${this.children(children)}</Provided>`;
  }

  private attribute(
    attributes: JsxAttributeLike[],
    name: string,
  ): Expression | undefined {
    const found = attributes.find(
      (item) => isJsxAttribute(item) && this.text(item.name) === name,
    ) as JsxAttribute | undefined;
    const value = found?.initializer;
    if (!value) return undefined;
    return isJsxExpression(value) ? value.expression : (value as Expression);
  }

  // Solid's flow

  private flow(
    node: Element,
    tag: string,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    if (tag === "Show") return this.show(attributes, children);
    if (tag === "Switch") return this.switch(attributes, children);
    if (tag === "For") return this.for(node, attributes, children);
    if (tag === "Repeat") return this.repeat(node, attributes, children);
    if (tag === "Dynamic") return this.dynamic(node, attributes, children);
    return refuse(node, this.source, "a Solid component without a Svelte form");
  }

  private onlyFn(children: readonly JsxChild[]): Expression | undefined {
    const real = children.filter(
      (child) => !isJsxText(child) || lineText(child.text).trim(),
    );
    const [only] = real;
    if (real.length !== 1 || !only || !isJsxExpression(only)) return undefined;
    return only.expression;
  }

  private shown(when: Expression, children: readonly JsxChild[]): string {
    const fn = this.onlyFn(children);
    if (!isFn(fn) || !fn.parameters.length)
      return isFn(fn) ? this.body(fn.body) : this.children(children);
    const name = this.parameter(fn.parameters[0]!, false);
    return `{const ${name} = $derived((${this.print(when)})!)}${this.body(fn.body)}`;
  }

  private show(attributes: JsxAttributeLike[], children: readonly JsxChild[]) {
    const when = this.attribute(attributes, "when")!;
    const fallback = this.attribute(attributes, "fallback");
    const isKeyed = attributes.some(
      (item) => isJsxAttribute(item) && this.text(item.name) === "keyed",
    );
    return this.either(
      this.print(when),
      () =>
        isKeyed
          ? `{#key ${this.print(when)}}${this.block(() => this.shown(when, children))}{/key}`
          : this.shown(when, children),
      () => (fallback ? this.markup(fallback) : ""),
    );
  }

  private switch(
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ) {
    const matches = children.filter((child) => isJsxElement(child));
    const branches = matches.map((match) => {
      const own = [...match.openingElement.attributes.properties];
      const when = this.attribute(own, "when")!;
      const body = this.block(() => this.shown(when, match.children));
      return `if ${this.print(when)}}${body}`;
    });
    const fallback = this.attribute(attributes, "fallback");
    const last = fallback
      ? `{:else}${this.block(() => this.markup(fallback))}`
      : "";
    return `{#${branches.join("{:else ")}${last}{/if}`;
  }

  private each(list: string, fn: Fn, key: string, fallback = ""): string {
    const [item] = fn.parameters;
    const name = item ? this.parameter(item, false) : "_";
    const index = this.indexOf(fn, key.includes(PLACE) ? PLACE : "");
    const count = index && `, ${index}`;
    const body = this.block(() => this.body(fn.body));
    return `{#each ${list} as ${name}${count}${key}}${body}${fallback}{/each}`;
  }

  private indexOf(fn: Fn, otherwise: string): string {
    const [, index] = fn.parameters;
    return index ? this.parameter(index, false) : otherwise;
  }

  private for(
    node: Element,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const list = this.attribute(attributes, "each")!;
    const keyed = this.attribute(attributes, "keyed");
    const fallback = this.attribute(attributes, "fallback");
    const empty = fallback
      ? `{:else}${this.block(() => this.markup(fallback))}`
      : "";
    const fn = this.onlyFn(children);

    if (fn && isIdentifier(fn) && this.snippets.has(this.text(fn)))
      return `{#each ${this.print(list)} as item, i}{@render ${this.text(fn)}(item, i)}${empty}{/each}`;
    if (!isFn(fn))
      return refuse(node, this.source, "a list without a function");
    return this.each(this.print(list), fn, this.key(fn, keyed), empty);
  }

  /** Rows follow the `value` that names their item. A list written in the markup
   * is made anew when what it reads changes, so its objects do not last. An
   * object without one is followed itself, as Solid does. An item that can also
   * be text or `true` may be in the list twice, and Svelte refuses a key it has
   * seen, so its place is part of its key. */
  private key(fn: Fn, keyed: Expression | undefined): string {
    const [item] = fn.parameters;
    if (!item || !isIdentifier(item.name)) return "";
    const name = this.text(item.name);
    if (keyed && isFn(keyed) && !isBlock(keyed.body)) {
      const own = this.text(keyed.parameters[0]!.name);
      const key = this.print(keyed.body);
      return ` (${key.replaceAll(new RegExp(`\\b${own}\\b`, "g"), name)})`;
    }
    if (keyed) return "";
    const type = typeOf(item.name, this.source);
    if (isPrimitive(type)) return "";
    if (canBePrimitive(type))
      return ` (${this.runtime("rowKey")}(${name}, ${this.indexOf(fn, PLACE)}))`;
    return this.namedByValue(type) ? ` (${name}.value)` : ` (${name})`;
  }

  private namedByValue(type: Type): boolean {
    const { checker } = this.source;
    const value = checker.getPropertyOfType(type, "value");
    return (
      !!value &&
      !(value.flags & SymbolFlags.Optional) &&
      checker.typeToString(checker.getTypeOfSymbol(value)) === "string"
    );
  }

  private repeat(
    node: Element,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const count = this.print(this.attribute(attributes, "count")!);
    const fn = this.onlyFn(children);
    if (!isFn(fn))
      return refuse(node, this.source, "a repeat without a function");
    const [index] = fn.parameters;
    const name = index ? `, ${this.parameter(index, false)}` : "";
    const body = this.block(() => this.body(fn.body));
    return `{#each { length: ${count} }${name}}${body}{/each}`;
  }

  private dynamic(
    node: Element,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const tag = this.attribute(attributes, "component")!;
    if (!isPrimitive(typeOf(tag, this.source)))
      return refuse(node, this.source, "a component chosen while drawing");
    const rest = attributes.filter(
      (item) => !isJsxAttribute(item) || this.text(item.name) !== "component",
    );
    const own = rest.map((item) => this.domAttribute(item)).join("");
    const inner = this.children(children) || this.spreadChildren(attributes);
    return `<svelte:element this={${this.print(tag)}}${own}>${inner}</svelte:element>`;
  }

  // Attributes

  private intrinsic(
    tag: string,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const html = this.attribute(attributes, "innerHTML");
    const own = attributes
      .filter(
        (item) => !isJsxAttribute(item) || this.text(item.name) !== "innerHTML",
      )
      .map((item) => this.domAttribute(item))
      .join("");
    if (VOID.test(tag)) return `<${tag}${own} />`;
    const inner = html
      ? `{@html ${this.print(html)}}`
      : this.children(children) ||
        (TEXT_ONLY.test(tag) ? "" : this.spreadChildren(attributes));
    return `<${tag}${own}>${inner}</${tag}>`;
  }

  /** What an element draws when its children come with `{...rest}`. */
  private spreadChildren(attributes: JsxAttributeLike[]): string {
    const last = attributes.findLast(
      (item) => isJsxSpreadAttribute(item) && this.hasChildren(item.expression),
    );
    if (!last || !isJsxSpreadAttribute(last)) return "";
    const draw = this.need("draw", "./src/Draw.svelte", false);
    return `{@render ${draw}(${this.print(last.expression)}.children)}`;
  }

  private hasChildren(node: Expression): boolean {
    const { checker } = this.source;
    const type = checker.getNonNullableType(typeOf(node, this.source));
    return checker
      .getPropertiesOfType(type)
      .some((property) => property.name === "children");
  }

  private spread(item: Node & { expression: Expression }): string {
    return ` {...${this.print(item.expression)}}`;
  }

  private ref(value: Expression): string {
    if (this.text(bare(value)) === "props.ref")
      return refuse(
        value,
        this.source,
        "a ref arrives in the rest of the props, or under a name of its own",
      );
    const node = bare(value);
    const isVariable =
      isIdentifier(node) &&
      this.source.checker.getSignaturesOfType(
        this.source.checker.getNonNullableType(typeOf(node, this.source)),
        SignatureKind.Call,
      ).length === 0;
    const set = isVariable
      ? `(el: any) => (${this.text(node)} = el)`
      : this.print(value);
    return ` {@attach ${this.runtime("ref")}(${set})}`;
  }

  private domAttribute(item: JsxAttributeLike): string {
    if (isJsxSpreadAttribute(item))
      return this.hasChildren(item.expression)
        ? ` {...${this.runtime("omit")}(${this.print(item.expression)}, "children")}`
        : this.spread(item);
    const given = this.text(item.name);
    const name = RENAMED[given] ?? given;
    const value = item.initializer;
    if (!value) return BOOLEAN.test(name) ? ` ${name}` : ` ${name}=""`;
    if (isStringLiteral(value)) return this.quoted(name, value);
    const expression = (value as { expression: Expression }).expression;

    if (name === "ref") return this.ref(expression);
    if (name === "style") return this.style(expression);
    if (/^on[A-Z]/.test(name))
      return ` ${name.toLowerCase()}={${this.print(expression)}}`;
    if (name.includes(":") && !/^(xlink|xml):/.test(name))
      return refuse(item, this.source, "an attribute with a prefix");
    const isFlag =
      !BOOLEAN.test(name) &&
      name !== "class" &&
      canBeBoolean(expression, this.source);
    const printed = this.print(expression);
    return ` ${name}={${isFlag ? `${this.runtime("flag")}(${printed})` : printed}}`;
  }

  private quoted(name: string, value: Node): string {
    const text = this.text(value);
    return text.includes("{") ? ` ${name}={${text}}` : ` ${name}=${text}`;
  }

  /** Each named style on its own: a new text for the whole attribute would
   * wipe what a behaviour has set on the element. */
  private style(value: Expression): string {
    const node = bare(value);
    if (isConditionalExpression(node)) return this.styleWhen(node, value);
    if (!isObjectLiteralExpression(node)) return this.styleText(value);

    const { properties } = node;
    const first = properties.findIndex((item) => !isSpreadAssignment(item));
    const named = first < 0 ? [] : properties.slice(first);
    if (!named.every((item) => isPropertyAssignment(item)))
      return this.styleText(value);

    const given = properties
      .slice(0, first < 0 ? undefined : first)
      .filter((item) => isSpreadAssignment(item))
      .map((item) => this.print(item.expression));
    const text = given.length
      ? ` style={${this.runtime("css")}(${given.join(", ")})}`
      : "";
    return text + this.styleNames(named, (printed) => printed);
  }

  /** Styles that are there on a condition: `test ? { ... } : undefined`. */
  private styleWhen(node: ConditionalExpression, value: Expression): string {
    const [yes, no] = [bare(node.whenTrue), bare(node.whenFalse)];
    const isUnset = (side: Expression) => this.text(side) === "undefined";
    const list = isUnset(no) ? yes : isUnset(yes) ? no : undefined;
    if (
      !list ||
      !isObjectLiteralExpression(list) ||
      !list.properties.every((item) => isPropertyAssignment(item))
    )
      return this.styleText(value);

    const test = this.print(node.condition);
    return this.styleNames([...list.properties], (printed) =>
      list === yes
        ? `${test} ? ${printed} : undefined`
        : `${test} ? undefined : ${printed}`,
    );
  }

  private styleNames(
    items: PropertyAssignment[],
    write: (printed: string) => string,
  ): string {
    return items
      .map((item) => {
        const name = this.text(item.name).replaceAll(/^"|"$/g, "");
        return ` style:${name}={${write(this.print(item.initializer))}}`;
      })
      .join("");
  }

  /** Styles given as text and by name, joined in the order they were. */
  private styleText(value: Expression): string {
    const node = bare(value);
    const parts: string[] = [];
    let named: string[] = [];
    const close = () => {
      if (named.length) parts.push(`{ ${named.join(", ")} }`);
      named = [];
    };
    for (const item of isObjectLiteralExpression(node) ? node.properties : [])
      if (isSpreadAssignment(item)) {
        close();
        parts.push(this.print(item.expression));
      } else named.push(this.print(item));
    close();
    if (!isObjectLiteralExpression(node)) parts.push(this.print(value));
    return ` style={${this.runtime("css")}(${parts.join(", ")})}`;
  }

  private component(
    tag: Node,
    name: string,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const first = firstName(tag);
    this.noteUse(this.text(first), first);
    if (this.snippets.has(name))
      return this.localPart(name, tag, attributes, children);

    const drawn: string[] = [];
    const own = attributes
      .map((item) =>
        this.isHeld(item, name, attributes)
          ? this.held(item)
          : this.prop(item, drawn),
      )
      .join("");
    const fn = this.onlyFn(children);
    const inner =
      isFn(fn) && fn.parameters.length
        ? this.childSnippet("children", fn)
        : isFn(fn)
          ? this.body(fn.body)
          : this.children(children);
    return `<${name}${own}>${drawn.join("")}${inner}</${name}>`;
  }

  /** Whether the item is a state of one of our parts, such as `open`, that
   * this module holds: it hears of each change in `onOpenChange`. */
  private isHeld(
    item: JsxAttributeLike,
    part: string,
    attributes: JsxAttributeLike[],
  ): item is JsxAttribute {
    const from = this.names.get(part)?.from ?? "";
    if (!OUR_PART.test(from) || isJsxSpreadAttribute(item)) return false;
    const name = this.text(item.name);
    const change = `on${name[0]!.toUpperCase()}${name.slice(1)}Change`;
    return attributes.some(
      (other) => isJsxAttribute(other) && this.text(other.name) === change,
    );
  }

  /** A plain `open={…}` lets a Svelte part move on by itself. Bound to a
   * reader alone, the part stays where its owner holds it. */
  private held(item: JsxAttribute): string {
    const value = this.attribute([item], this.text(item.name));
    const read = value ? this.print(value) : "true";
    return ` bind:${this.text(item.name)}={() => ${read}, () => {}}`;
  }

  /** A component declared inside the part is a snippet that takes its props. */
  private localPart(
    name: string,
    tag: Node,
    attributes: JsxAttributeLike[],
    children: readonly JsxChild[],
  ): string {
    const { checker } = this.source;
    const [call] = checker.getSignaturesOfType(
      typeOf(tag, this.source),
      SignatureKind.Call,
    );
    if (!call?.parameters.length) return `{@render ${name}()}`;

    const props = attributes.map((item) => {
      if (isJsxSpreadAttribute(item))
        return `...${this.print(item.expression)}`;
      const value = this.attribute([item], this.text(item.name));
      return `${this.text(item.name)}: ${value ? this.print(value) : "true"}`;
    });
    if (!children.length) return `{@render ${name}({ ${props.join(", ")} })}`;

    const inner = this.fresh("inner");
    const body = this.block(() => this.children(children));
    props.push(`children: ${inner}`);
    return `{#snippet ${inner}()}${body}{/snippet}{@render ${name}({ ${props.join(", ")} })}`;
  }

  /** A snippet written inside the component that takes it. */
  private childSnippet(name: string, fn: Fn): string {
    const own = fn.parameters.map((p) => this.parameter(p, Boolean(p.type)));
    // @ui-sdk/svelte hands `render` its props as one field of an object.
    const parameters = name === "render" ? [`{ props: ${own[0]} }`] : own;
    const body = this.block(() => this.body(fn.body));
    return `{#snippet ${name}(${parameters.join(", ")})}${body}{/snippet}`;
  }

  /** Whether a snippet called `name` would hide a variable its body reads. */
  private hides(name: string, body: Node): boolean {
    return some(
      body,
      (node) =>
        isIdentifier(node) &&
        this.text(node) === name &&
        this.declarationOf(node) !== undefined,
    );
  }

  private prop(item: JsxAttributeLike, drawn: string[]): string {
    if (isJsxSpreadAttribute(item)) return this.spread(item);
    const given = this.text(item.name);
    const isDom =
      /^on[A-Z]/.test(given) &&
      isDomProp(
        this.source.checker.getContextualType(item.parent as Expression),
        given,
      );
    const name = isDom ? given.toLowerCase() : given;
    const value = item.initializer;
    if (!value) return name.startsWith("data-") ? ` ${name}=""` : ` ${name}`;
    if (isStringLiteral(value)) return this.quoted(name, value);

    const expression = (value as { expression: Expression }).expression;
    const node = bare(expression);
    if (name === "ref") return this.ref(expression);
    if (name === "style" && !isPrimitive(typeOf(node, this.source)))
      return this.styleText(expression);
    if (this.hides(name, node)) return ` ${name}={${this.print(expression)}}`;
    if (isFn(node) && isDrawing(node, this.source)) {
      drawn.push(this.childSnippet(name, node));
      return "";
    }
    if (
      isJsxElement(node) ||
      isJsxFragment(node) ||
      node.kind === SyntaxKind.JsxSelfClosingElement
    ) {
      const body = this.block(() => this.markup(node));
      drawn.push(`{#snippet ${name}()}${body}{/snippet}`);
      return "";
    }
    return ` ${name}={${this.print(expression)}}`;
  }

  // The part itself

  /** Splits a part's body into its script and its markup. */
  part(node: Fn | FunctionDeclaration): {
    script: string;
    markup: string;
  } {
    const body = (node as Fn).body;
    if (!isBlock(body)) return { script: "", markup: this.root(body) };

    const script: string[] = [];
    const statements = [...body.statements];
    let at = body.getStart(this.source.file) + 1;
    let markup = "";

    while (statements.length > 0) {
      const first = statements.shift()!;
      const start = first.getStart(this.source.file);
      const before = this.source.file.text.slice(at, start);
      at = first.end;

      if (isReturnStatement(first)) {
        markup = first.expression ? this.root(first.expression) : "";
        break;
      }
      if (isIfStatement(first) && hasReturn(first)) {
        markup = this.earlyReturn(first, statements);
        break;
      }
      const drawn = this.drawnStatement(first);
      if (!drawn) script.push(before + this.print(first));
    }
    return { script: script.join(""), markup };
  }

  private root(value: Expression): string {
    const node = bare(value);
    return isJsxElement(node) ? this.element(node, true) : this.markup(node);
  }

  /** A local that only draws is a snippet, and leaves the script. */
  drawnStatement(node: Statement): boolean {
    if (isFunctionDeclaration(node) && node.body && drawsMarkup(node.body)) {
      const name = this.text(node.name!);
      this.snippets.add(name);
      this.snippet(name, node as unknown as Fn);
      return true;
    }
    if (isExpressionStatement(node) || !isVariableStatement(node)) return false;
    const [only, second] = node.declarationList.declarations;
    const value = only?.initializer && bare(only.initializer);
    if (!only || second || !value || !hasMarkup(value)) return false;

    const name = this.text(only.name);
    const isData =
      isObjectLiteralExpression(value) || isArrayLiteralExpression(value);
    if (isData || isCallExpression(value)) return false;
    if (isFn(value)) {
      if (!drawsMarkup(value.body)) return false;
      this.snippet(name, value);
    } else this.declare(name, "", () => this.markup(value));
    this.snippets.add(name);
    return true;
  }

  /** The snippets of the part's own block. */
  get rootSnippets(): string {
    return this.blocks[0]!.join("");
  }
}

/** Where our own parts come from. The bare ones are those of `@ui-sdk`. */
const OUR_PART = /^(?!.*\/bare\/)(\.|@risinghq\/ui\/solid)/;

/** `parts` in `parts.Item`. */
const firstName = (tag: Node): Node =>
  isPropertyAccessExpression(tag) ? firstName(tag.expression) : tag;

const hasReturn = (node: Node): boolean => {
  let found = isReturnStatement(node);
  node.forEachChild((child) => {
    if (!isFn(child)) found ||= hasReturn(child);
  });
  return found;
};
