// Turns the source of a Solid part into the source of a Vue one.

import { parseSync } from "vite";

type Node = { type: string; start: number; end: number; [key: string]: any };

/** What a name inside a part turns into: called with no arguments, or read. */
type Alias = { called: string; read: string };

type Part = {
  /** The names of the props the caller may hold, read from the source. */
  names: Set<string>;
  booleans: Set<string>;
  markup: Set<string>;
  optional: Set<string>;
  /** The contexts the markup gives a value to, which Vue does in setup. */
  provided: string[];
  usesSlots: boolean;
  /** Its `props` is then an object that is read through, not a plain one. */
  holdsState: boolean;
  /** Some of its props are named in a type of another file. */
  hasForeignProps: boolean;
  /** The children are a function that draws one item. */
  callsChildren: boolean;
};

const SOLID = new Set(["solid-js", "@solidjs/web"]);

/** Calls the helpers in vue/src/part.ts answer by the same name. */
const HELPERS = new Set([
  "createContext",
  "createEffect",
  "createMemo",
  "createSignal",
  "omit",
  "onCleanup",
  "onSettled",
  "useContext",
]);

/** A part that calls one of these keeps state between two renders. */
const STATE = /\b(create[A-Z]\w+|useContext|useWords|onSettled)\b/;

/** Solid's types that Vue has under another name. */
const VUE_TYPES: Record<string, string> = {
  "JSX.CSSProperties": "CSSProperties",
  "JSX.AnchorHTMLAttributes": "AnchorHTMLAttributes",
  "JSX.ButtonHTMLAttributes": "ButtonHTMLAttributes",
  "JSX.DialogHtmlAttributes": "DialogHTMLAttributes",
  "JSX.VideoHTMLAttributes": "VideoHTMLAttributes",
};

const ATTRIBUTES: Record<string, string> = {
  button: "ButtonHTMLAttributes",
  video: "VideoHTMLAttributes",
};

const ELEMENTS: Record<string, string> = {
  button: "HTMLButtonElement",
  input: "HTMLInputElement",
  select: "HTMLSelectElement",
  textarea: "HTMLTextAreaElement",
};

/** What an @ui-sdk part hands its slot, when that is not its state. */
const SLOT_FIELDS: Record<string, string> = {
  CalendarWeeks: "cell",
  CalendarWeekdays: "index",
};

const quote = (text: string) => JSON.stringify(text);
const keyOf = (name: string) =>
  /^[A-Za-z_$][\w$]*$/.test(name) ? name : quote(name);
const isPartName = (name: string | undefined) => /^[A-Z]/.test(name ?? "");

/** Attributes Vue passes on as written, so they are never declared. */
const isPassed = (name: string) =>
  name === "class" ||
  name === "style" ||
  name === "children" ||
  name.includes("-");

function* childrenOf(node: Node): Generator<Node> {
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent") continue;
    for (const item of Array.isArray(value) ? value : [value])
      if (item && typeof item === "object" && typeof item.type === "string")
        yield item;
  }
}

function* walk(node: Node): Generator<Node> {
  yield node;
  for (const child of childrenOf(node)) yield* walk(child);
}

const bare = (node: Node): Node =>
  node.type === "ParenthesizedExpression" ||
  node.type === "TSNonNullExpression" ||
  node.type === "TSAsExpression"
    ? bare(node.expression)
    : node;

/** JSX text as the browser gets it: lines are trimmed and joined by a space. */
function textOf(raw: string): string {
  const lines = raw.split("\n");
  return lines
    .map((line, i) => {
      const start = i === 0 ? line : line.trimStart();
      return i === lines.length - 1 ? start : start.trimEnd();
    })
    .filter(Boolean)
    .join(" ");
}

/** Vue lowers nothing but the first letter of an event's name. */
const eventOf = (name: string) =>
  /^on[A-Z]/.test(name) ? `on${name[2]}${name.slice(3).toLowerCase()}` : name;

function parse(source: string, file: string): Node {
  const { program, errors } = parseSync(`${file}.tsx`, source);
  if (errors.length) throw new Error(`${file}: ${errors[0]!.message}`);
  return program as unknown as Node;
}

const declarationOf = (item: Node): Node | undefined =>
  item.type === "ExportNamedDeclaration" ? item.declaration : item;

/** The constants of a module that list names, such as the keys of a frame. */
function listsIn(program: Node): Map<string, string[]> {
  const lists = new Map<string, string[]>();
  for (const item of program.body as Node[]) {
    const declared = declarationOf(item);
    if (declared?.type !== "VariableDeclaration") continue;
    for (const { id, init } of declared.declarations as Node[]) {
      const value = init && bare(init);
      if (
        value?.type === "ArrayExpression" &&
        value.elements.every((e: Node) => e?.type === "Literal")
      )
        lists.set(
          id.name,
          value.elements.map((e: Node) => e.value),
        );
    }
  }
  return lists;
}

/** The same for a prop, which may also be a callback of our own naming. */
const DOM_EVENT =
  /^on(Pointer|Mouse|Key|Focus|Touch|Drag|Animation|Transition|Composition)[A-Z]/;
const propOf = (name: string) => (DOM_EVENT.test(name) ? eventOf(name) : name);

export type Options = {
  /** Reads another Solid part by its name. */
  sourceOf: (file: string) => string;
  /** The module that stands in for one of Solid's. */
  moduleOf: (from: string) => string;
  /** Where the helpers of Vue parts are. */
  helpers: string;
};

export function translate(
  source: string,
  file: string,
  { sourceOf, moduleOf, helpers }: Options,
): string {
  const program = parse(source, file);

  const fromVue = new Set<string>();
  const fromPart = new Set<string>();
  const fromComponent = new Set<string>();
  const aliases = new Map<string, Alias>();
  /** Functions inside a part that return markup, called and not mounted. */
  const local = new Set<string>();
  /** The type parameters of the part being written, as what they extend. */
  const limits = new Map<string, string>();
  /** What a slot was handed, which nothing types. */
  const untyped = new Set<string>();
  /** The element whose attribute is being written. */
  let owner = "";
  /** Inside the type of the children, which a slot hands plain values. */
  let isSlotType = false;
  let part: Part | undefined;
  /** Inside the markup a callback returns, which is drawn again each time. */
  let isDrawing = false;

  const vue = (name: string) => (fromVue.add(name), name);
  const h = () => (fromPart.add("h"), "h");
  const text = (node: Node) => source.slice(node.start, node.end);

  function fail(node: Node, why: string): never {
    const line = source.slice(0, node.start).split("\n").length;
    throw new Error(`${file}.tsx:${line}: ${why}`);
  }

  function withAliases<T>(added: Record<string, Alias>, run: () => T): T {
    const before = new Map(aliases);
    for (const [name, alias] of Object.entries(added)) aliases.set(name, alias);
    try {
      return run();
    } finally {
      aliases.clear();
      for (const [name, alias] of before) aliases.set(name, alias);
    }
  }

  /** The source of a node, with everything inside it translated. */
  function copy(node: Node): string {
    const inner = [...childrenOf(node)].sort((a, b) => a.start - b.start);
    let out = "";
    let at = node.start;
    for (const child of inner) {
      if (child.start < at) continue;
      out += source.slice(at, child.start) + write(child);
      at = child.end;
    }
    return out + source.slice(at, node.end);
  }

  // Markup

  const tagOf = (name: Node): string =>
    name.type === "JSXMemberExpression"
      ? `${tagOf(name.object)}.${name.property.name}`
      : name.name;

  const isElement = (tag: string) => /^[a-z][\w-]*$/.test(tag);

  const attributeOf = (node: Node, name: string): Node | undefined =>
    node.openingElement.attributes.find(
      (item: Node) => item.type === "JSXAttribute" && item.name.name === name,
    );

  /** The expression an attribute holds. */
  function valueOf(attribute: Node): string {
    const { name, value } = attribute;
    if (!value) return name.name.startsWith("data-") ? '""' : "true";
    if (value.type === "JSXExpressionContainer") return write(value.expression);
    if (value.type === "Literal") return quote(value.value);
    return write(value);
  }

  function spread(node: Node): string {
    if (!part?.holdsState || text(node) !== "props") return write(node);
    fromPart.add("omit");
    return "omit(props)";
  }

  function propsOf(node: Node, skip: string[], key?: string): string {
    const tag = tagOf(node.openingElement.name);
    const parts = (node.openingElement.attributes as Node[])
      .filter((item) => !skip.includes(item.name?.name))
      .map((item) => propFrom(item, tag));
    if (key) parts.unshift(`key: ${key}`);

    const written = parts.filter(Boolean);
    return written.length ? `{ ${written.join(", ")} }` : "null";
  }

  /** One attribute of `tag` as a prop, or nothing when Vue needs none. */
  function propFrom(item: Node, tag: string): string | undefined {
    if (item.type === "JSXSpreadAttribute")
      return `...${spread(item.argument)}`;
    if (item.name.type !== "JSXIdentifier")
      return fail(item, "a namespaced attribute");

    const name: string = item.name.name;
    owner = isElement(tag) && /^on[A-Z]/.test(name) ? tag : "";
    const value = valueOf(item);
    owner = "";

    // Vue hands a caller's ref the component, so there is none to pass on.
    if (value === "props.ref") return undefined;
    if (name === "ref") {
      fromPart.add("elementRef");
      return `ref: elementRef(${value})`;
    }
    // `^` writes the attribute, the value a form's reset returns to.
    if (isElement(tag) && name === "defaultValue") return `"^value": ${value}`;
    if (isElement(tag) && name === "defaultChecked")
      return `"^checked": ${value === "true" ? '""' : `(${value}) ? "" : undefined`}`;

    const written = isElement(tag) ? eventOf(name) : propOf(name);
    return written === value ? value : `${keyOf(written)}: ${value}`;
  }

  function childrenList(nodes: Node[]): string[] {
    const list: string[] = [];
    for (const node of nodes) {
      if (node.type === "JSXText") {
        const content = textOf(node.raw ?? text(node));
        if (/&\w+;/.test(content)) fail(node, "an entity in text");
        if (content) list.push(quote(content));
      } else if (node.type === "JSXExpressionContainer") {
        if (node.expression.type !== "JSXEmptyExpression")
          list.push(
            isChildren(node.expression)
              ? contentSlot()
              : write(node.expression),
          );
      } else list.push(write(node));
    }
    return list;
  }

  const isText = (code: string) => /^"([^"\\]|\\.)*"$/.test(code);

  /** The only thing between a tag's ends when that is a function. */
  function functionChild(node: Node): Node | undefined {
    const inner = node.children.filter(
      (child: Node) => child.type !== "JSXText" || textOf(text(child)),
    );
    const only =
      inner.length === 1 && inner[0].type === "JSXExpressionContainer"
        ? bare(inner[0].expression)
        : undefined;
    return only?.type === "ArrowFunctionExpression" ? only : undefined;
  }

  /** The markup a callback returns, as a function body. */
  function bodyOf(fn: Node, key?: string): string {
    const before = isDrawing;
    isDrawing = true;
    const body = drawnBody(fn, key);
    isDrawing = before;
    return body;
  }

  function drawnBody(fn: Node, key?: string): string {
    if (fn.body.type !== "BlockStatement") return keyed(fn.body, key);
    const statements = fn.body.body as Node[];
    return `{ ${statements
      .map((item) =>
        item.type === "ReturnStatement"
          ? `return ${keyed(item.argument, key)};`
          : write(item),
      )
      .join("\n")} }`;
  }

  function keyed(node: Node, key?: string): string {
    if (!key) return write(node);
    const inner = bare(node);
    if (
      inner.type === "JSXElement" &&
      !["Show", "For"].includes(tagOf(inner.openingElement.name))
    )
      return element(inner, key);
    const drawn = write(node);
    return `${h()}(${vue("Fragment")}, { key: ${key} }, ${inner.type === "JSXFragment" ? drawn : `[${drawn}]`})`;
  }

  function loop(node: Node): string {
    const list = attributeOf(node, "each")!.value.expression as Node;
    const each = write(list);
    const isOptional =
      list.type === "MemberExpression" &&
      list.object.name === "props" &&
      part?.optional.has(list.property.name);
    const dot = isOptional ? "?." : ".";
    const fn = functionChild(node);
    if (!fn) {
      const only = node.children.find(
        (child: Node) => child.type === "JSXExpressionContainer",
      );
      return `(${each})${dot}map((item) => ${write(only.expression)}(item))`;
    }

    const [item, index] = fn.params as Node[];
    const by = attributeOf(node, "keyed")?.value.expression as Node | undefined;
    const isByIndex = by?.type === "Literal" && by.value === false;
    const added: Record<string, Alias> = {};
    // An item keyed by a function or by its place is read through a call.
    if (item && by) {
      if (item.type !== "Identifier") fail(item, "a keyed item taken apart");
      added[item.name] = { called: item.name, read: `() => ${item.name}` };
    }
    if (index && !isByIndex)
      added[index.name] = { called: index.name, read: `() => ${index.name}` };

    const name = item?.type === "Identifier" ? item.name : undefined;
    const readsSlot = [...walk(list)].some(
      (one) => one.type === "Identifier" && untyped.has(one.name),
    );
    const isLoose = item && !item.typeAnnotation && readsSlot;
    if (isLoose && item.type === "Identifier") untyped.add(item.name);
    const params = [
      item ? `${text(item)}${isLoose ? ": any" : ""}` : "",
      index?.name,
    ]
      .filter(Boolean)
      .join(", ");
    const key =
      by && !isByIndex
        ? keyFrom(by, name ?? fail(by, "a key with no item"))
        : undefined;
    const body = withAliases(added, () => bodyOf(fn, key));
    const fallback = attributeOf(node, "fallback");
    const mapped = `(${each})${dot}map((${params}) => ${body})`;
    if (!fallback) return mapped;
    return `((${each})${dot}length ? ${mapped} : ${valueOf(fallback)})`;
  }

  /** `(step) => step.value` read for `item`. */
  function keyFrom(by: Node, item: string): string {
    if (by.type !== "ArrowFunctionExpression") return `(${write(by)})(${item})`;
    const [param] = by.params as Node[];
    if (param!.type === "Identifier")
      return text(by.body).replace(new RegExp(`\\b${param!.name}\\b`), item);
    if (param!.type === "ObjectPattern") return `${item}.${text(by.body)}`;
    return fail(by, "a key function");
  }

  function condition(node: Node): string {
    const when = valueOf(attributeOf(node, "when")!);
    const fallback = attributeOf(node, "fallback");
    const otherwise = fallback ? valueOf(fallback) : "null";
    const fn = functionChild(node);
    if (!fn) {
      const inner = childrenList(node.children);
      const shown = inner.length === 1 ? inner[0] : `[${inner.join(", ")}]`;
      return `((${when}) ? ${shown} : ${otherwise})`;
    }

    const [item] = fn.params as Node[];
    const isKeyed = attributeOf(node, "keyed");
    const added: Record<string, Alias> =
      item && !isKeyed
        ? { [item.name]: { called: item.name, read: `() => ${item.name}` } }
        : {};
    fromPart.add("given");
    const drawn = withAliases(added, () => bodyOf(fn));
    return `given(${when}, (${item ? text(item) : ""}) => ${drawn}${fallback ? `, () => ${otherwise}` : ""})`;
  }

  function element(node: Node, key?: string): string {
    const tag = tagOf(node.openingElement.name);
    if (tag === "For") return loop(node);
    if (tag === "Show") return condition(node);
    if (tag.endsWith("Context")) return provider(node, tag);
    if (tag === "Repeat") {
      const fn = functionChild(node)!;
      const [index] = fn.params as Node[];
      const count = valueOf(attributeOf(node, "count")!);
      return `Array.from({ length: ${count} }, (${index ? `_, ${text(index)}` : ""}) => ${bodyOf(fn)})`;
    }
    if (local.has(tag)) return localCall(node, tag);

    if (isSdk(tag)) return sdkPart(node, tag, key);

    const isDynamic = tag === "Dynamic";
    const type = isDynamic
      ? valueOf(attributeOf(node, "component")!)
      : isElement(tag)
        ? quote(tag)
        : tag;
    const props = propsOf(node, isDynamic ? ["component"] : [], key);
    const takesSlot = !isDynamic && !isElement(tag);

    const fn = takesSlot ? functionChild(node) : undefined;
    if (fn) {
      // A slot hands over the value itself, where Solid hands a function.
      const plain = (fn.params as Node[])
        .filter((param) => param.type === "Identifier")
        .map(({ name }) => [name, { called: name, read: name }]);
      const body = withAliases(Object.fromEntries(plain), () => bodyOf(fn));
      return `${h()}(${type}, ${props}, (${fn.params.map(text).join(", ")}) => ${body})`;
    }

    const inner = childrenList(node.children);
    if (!inner.length && spreadsChildren(node)) inner.push(contentSlot());
    if (!inner.length)
      return `${h()}(${type}${props === "null" ? "" : `, ${props}`})`;
    if (takesSlot)
      return `${h()}(${type}, ${props}, () => [${inner.join(", ")}])`;
    const single = inner.length === 1 && isText(inner[0]!);
    return `${h()}(${type}, ${props}, ${single ? inner[0] : `[${inner.join(", ")}]`})`;
  }

  /** A part of @ui-sdk, or one made with its createParts. */
  const isSdk = (tag: string) => tag.startsWith("parts.") || sdkNames.has(tag);

  /** Its Vue slots get `{ state }`, and `render` is a slot of its own. */
  function sdkPart(node: Node, tag: string, key?: string): string {
    const render = attributeOf(node, "render")?.value.expression as
      | Node
      | undefined;
    const props = propsOf(node, ["render"], key);
    const fn = functionChild(node);
    if (fn) untypedNames(fn);

    const inner = childrenList(fn ? [] : node.children);
    if (!fn && !inner.length && spreadsChildren(node))
      inner.push(contentSlot());
    const content = fn
      ? `(${fn.params.length ? slotField(SLOT_FIELDS[tag] ?? "state", text(fn.params[0])) : ""}) => ${bodyOf(fn)}`
      : inner.length
        ? `() => [${inner.join(", ")}]`
        : undefined;
    if (!render)
      return `${h()}(${tag}, ${props}${content ? `, ${content}` : ""})`;
    return `${h()}(${tag}, ${props}, { ${renderSlot(render)}, ${content ? `default: ${content}` : ""} })`;
  }

  const slotField = (key: string, pattern: string) =>
    pattern === key ? `{ ${key} }` : `{ ${key}: ${pattern} }`;

  function untypedNames(fn: Node): void {
    for (const param of fn.params as Node[])
      for (const { type, name } of walk(param))
        if (type === "Identifier") untyped.add(name);
  }

  /** `render` may be a function, or one only when a condition holds. */
  function renderSlot(render: Node): string {
    const inner = bare(render);
    if (inner.type === "ArrowFunctionExpression")
      return `render: ${renderer(inner)}`;
    if (inner.type !== "ConditionalExpression")
      return fail(render, "a render that is no function");
    const [yes, no] = [bare(inner.consequent), bare(inner.alternate)];
    const isYes = yes.type === "ArrowFunctionExpression";
    const drawn = `{ render: ${renderer(isYes ? yes : no)} }`;
    return `...((${write(inner.test)}) ? ${isYes ? `${drawn} : null` : `null : ${drawn}`})`;
  }

  /** The element drawn in place of the part's own, with the part's content. */
  function renderer(fn: Node): string {
    untypedNames(fn);
    const drawn = bare(fn.body);
    const tag = tagOf(drawn.openingElement.name);
    const attributes = text(fn.params[0]);
    if (!isElement(tag))
      return `({ props: ${attributes} }: any) => ${write(drawn)}`;
    return `({ props: ${attributes}, children: Content }: any) => ${h()}(${quote(tag)}, ${propsOf(drawn, [])}, [${h()}(Content)])`;
  }

  function provider(node: Node, tag: string): string {
    const value = valueOf(attributeOf(node, "value")!);
    const inner = childrenList(node.children);
    if (!part || isDrawing) {
      fromPart.add("Provided");
      return `${h()}(Provided, { context: ${tag}, value: ${value} }, () => [${inner.join(", ")}])`;
    }

    fromPart.add("provideContext");
    part.provided.push(`provideContext(${tag}, ${value});\n`);
    return inner.length === 1 ? inner[0]! : `[${inner.join(", ")}]`;
  }

  /** Solid draws the children in a spread; Vue has them in a slot. */
  const spreadsChildren = (node: Node) =>
    !!part &&
    node.openingElement.attributes.some(
      (item: Node) =>
        item.type === "JSXSpreadAttribute" &&
        (item.argument.name === "props" ||
          withChildren.has(item.argument.name) ||
          (isOmit(item.argument) &&
            !omitted(item.argument).includes("children"))),
    );
  const withChildren = new Set<string>();

  const isChildren = (node: Node) =>
    node.type === "MemberExpression" &&
    node.object.name === "props" &&
    node.property.name === "children";

  /** The children where they are drawn. */
  function contentSlot(): string {
    if (!part) throw new Error(`${file}: children outside a part`);
    part.usesSlots = true;
    return "slots.default?.()";
  }

  /** The children as a value, which is nothing when they draw nothing. */
  function slotValue(): string {
    contentSlot();
    if (part!.callsChildren) return "slots.default";
    fromComponent.add("drawn");
    return 'drawn(slots, "default")';
  }

  function localCall(node: Node, tag: string): string {
    const props = propsOf(node, []);
    const inner = childrenList(node.children);
    const given = props === "null" ? [] : [props.slice(2, -2)];
    if (inner.length) given.push(`children: [${inner.join(", ")}]`);
    return `${tag}(${given.length ? `{ ${given.join(", ")} }` : ""})`;
  }

  // Parts

  /** A function that takes `props` and returns markup. */
  /** A view of its own that takes nothing but keeps state. */
  const isStateful = (node: Node) =>
    node.type === "FunctionDeclaration" &&
    isPartName(node.id?.name) &&
    STATE.test(text(node.body)) &&
    node.body.body.at(-1)?.type === "ReturnStatement";

  function isPart(node: Node | null | undefined): node is Node {
    if (
      !node ||
      !/^(ArrowFunctionExpression|FunctionDeclaration)$/.test(node.type)
    )
      return false;
    const [param, more] = node.params as Node[];
    if (!param) return !part && isStateful(node);
    if (param?.type !== "Identifier" || param.name !== "props" || more)
      return false;
    if (node.body.type !== "BlockStatement") return true;
    return node.body.body.at(-1)?.type === "ReturnStatement";
  }

  const types = new Map<string, Node>();
  for (const item of program.body as Node[]) {
    const declared = declarationOf(item);
    if (declared?.type === "TSTypeAliasDeclaration")
      types.set(declared.id.name, declared.typeAnnotation);
  }

  /** The tags each function of the module draws. */
  const tagsDrawn = new Map<string, string[]>();
  for (const item of program.body as Node[]) {
    const declared = declarationOf(item);
    const [name, body] =
      declared?.type === "VariableDeclaration"
        ? [declared.declarations[0].id.name, declared.declarations[0].init]
        : [declared?.id?.name, declared?.body];
    if (!name || !body) continue;
    tagsDrawn.set(
      name,
      [...walk(body)]
        .filter((node) => node.type === "JSXOpeningElement")
        .map((node) => tagOf(node.name)),
    );
  }

  function drawsItself(name: string): boolean {
    const reached = new Set(tagsDrawn.get(name));
    for (const tag of reached)
      for (const next of tagsDrawn.get(tag) ?? []) reached.add(next);
    return reached.has(name);
  }

  const lists = listsIn(program);
  const sdkNames = new Set(
    (program.body as Node[])
      .filter(
        (item) =>
          item.type === "ImportDeclaration" &&
          item.source.value.startsWith("@ui-sdk/"),
      )
      .flatMap((item) =>
        item.specifiers.map((one: Node) => one.local.name as string),
      ),
  );

  /** The names in a list, which may stand in the module it is imported from. */
  function listOf(node: Node): string[] {
    const own = lists.get(node.name);
    if (own) return own;
    const from = (program.body as Node[]).find(
      (item) =>
        item.type === "ImportDeclaration" &&
        item.specifiers.some((one: Node) => one.local.name === node.name),
    )?.source.value as string | undefined;
    if (!from?.startsWith("./")) return fail(node, "an unknown list of props");
    const other = from.slice(2).replace(/\.tsx?$/, "");
    return (
      listsIn(parse(sourceOf(other), other)).get(node.name) ??
      fail(node, "an unknown list of props")
    );
  }

  /** The attributes of an element, which a part only passes on. */
  const isElementType = (name: string) => /^(Attrs$|JSX\.)/.test(name);

  /** Adds the members a props type spells out in this file. */
  function readType(
    node: Node | undefined,
    found: Part,
    seen = new Set<string>(),
  ): void {
    if (!node) return;
    if (node.type === "TSTypeAnnotation")
      return readType(node.typeAnnotation, found, seen);
    if (node.type === "TSIntersectionType" || node.type === "TSUnionType")
      return node.types.forEach((item: Node) => readType(item, found, seen));
    if (node.type === "TSTypeReference") {
      const name = text(node.typeName);
      if (name === "Omit" || name === "Partial")
        return readType(node.typeArguments.params[0], found, seen);
      if (seen.has(name)) return;
      seen.add(name);
      if (!types.has(name) && !isElementType(name))
        found.hasForeignProps = true;
      return readType(types.get(name), found, seen);
    }
    if (node.type === "TSTypeLiteral")
      for (const member of node.members as Node[]) readMember(member, found);
  }

  function readMember(member: Node, found: Part) {
    const name: string = member.key.name ?? member.key.value;
    const type = member.typeAnnotation ? text(member.typeAnnotation) : "";
    const isCallback = type.includes("=>");

    found.names.add(name);
    if (member.optional) found.optional.add(name);
    if (isCallback) return;
    if (/\bboolean\b/.test(type)) found.booleans.add(name);
    if (type.includes("JSX.Element")) found.markup.add(name);
  }

  const omitted = (omission: Node): string[] =>
    omission.arguments
      .slice(1)
      .flatMap((item: Node) =>
        item.type === "SpreadElement" ? listOf(item.argument) : [item.value],
      );

  const isOmit = (node: Node | null | undefined): boolean =>
    node?.type === "CallExpression" &&
    node.callee.name === "omit" &&
    node.arguments[0].name === "props";

  function readPart(fn: Node): Part {
    const found: Part = {
      names: new Set(),
      booleans: new Set(),
      markup: new Set(),
      optional: new Set(),
      provided: [],
      usesSlots: false,
      holdsState: false,
      hasForeignProps: false,
      callsChildren: [...walk(fn.body)].some(
        (node) => node.type === "CallExpression" && isChildren(node.callee),
      ),
    };
    readType(fn.params[0]?.typeAnnotation, found);
    for (const node of walk(fn.body)) {
      if (node.type === "MemberExpression" && node.object.name === "props")
        found.names.add(
          node.computed ? node.property.value : propOf(node.property.name),
        );
      if (isOmit(node)) omitted(node).forEach((name) => found.names.add(name));
    }
    for (const name of found.names)
      if (isPassed(name)) found.names.delete(name);
    return found;
  }

  /** Whether a part handles its value itself, so `v-model` has to reach what it
   * reads. One that hands its value on leaves that to the part it draws. */
  const ownsValue = (body: Node): boolean => {
    const read = new Set(
      [...walk(body)]
        .filter(
          (node) =>
            node.type === "MemberExpression" && node.object.name === "props",
        )
        .map((node) => node.property.name),
    );
    return read.has("value") && read.has("onValueChange");
  };

  /** Vue has to be told the name of every prop a part reads. When some of them
   * come from a type of another file, a whole `props` given to a function would
   * hide which. */
  function checkHandovers(body: Node) {
    for (const node of walk(body)) {
      const handed: Node[] =
        node.type === "CallExpression" && !isOmit(node)
          ? node.arguments
          : node.type === "ArrowFunctionExpression"
            ? [node.body]
            : [];
      if (handed.some((it) => it.type === "Identifier" && it.name === "props"))
        fail(node, "the whole of `props` given to a function: name each prop");
    }
  }

  const partCall = (fn: Node, name: string) =>
    withLimits(fn, () => partOf(fn, name));

  function partOf(fn: Node, name: string): string {
    const outer = part;
    const found = (part = readPart(fn));
    const statements: Node[] =
      fn.body.type === "BlockStatement" ? fn.body.body : [];
    const givesContext = [...walk(fn.body)].some(
      (node) =>
        node.type === "JSXOpeningElement" &&
        tagOf(node.name).endsWith("Context"),
    );
    const holdsState =
      givesContext ||
      ownsValue(fn.body) ||
      STATE.test(statements.map(text).join("\n")) ||
      /\bcreate[A-Z]\w+\(/.test(text(fn.body));
    found.holdsState = holdsState;
    const namesItsProps = [...walk(fn.body)].some(isOmit);
    if (holdsState && found.hasForeignProps && !namesItsProps)
      checkHandovers(fn.body);
    const body = withAliases({}, () => partBody(fn, statements, holdsState));

    const [param] = fn.params as Node[];
    if (param && !param.typeAnnotation) fail(fn, "a part with untyped props");
    const type = param ? write(param.typeAnnotation.typeAnnotation) : "object";
    const readsProps = param ? "(props)" : "()";
    const args = found.usesSlots ? "(props, { slots })" : readsProps;
    const booleans = [...found.booleans].map(quote).join(", ");
    part = outer;

    if (!holdsState) {
      fromComponent.add("component");
      return `component<${type}>(${args} => ${body}${booleans ? `, [${booleans}]` : ""})`;
    }
    fromPart.add("part");
    const others = [...found.names]
      .filter((item) => !found.booleans.has(item))
      .map(quote)
      .join(", ");
    return `part<${type}>(${quote(name)}, { props: [${others}], booleans: [${booleans}] }, ${args} => ${body})`;
  }

  /** A const cannot be generic, so each parameter becomes what it extends. */
  function withLimits<T>(fn: Node, run: () => T): T {
    const params = (fn.typeParameters?.params ?? []) as Node[];
    for (const param of params)
      limits.set(
        param.name.name ?? param.name,
        param.constraint ? write(param.constraint) : "any",
      );
    const result = run();
    limits.clear();
    return result;
  }

  function partBody(fn: Node, statements: Node[], holdsState: boolean): string {
    if (fn.body.type !== "BlockStatement") {
      const drawn = write(fn.body);
      if (part!.provided.length)
        return `{\n${part!.provided.join("")}return () => ${wrapped(drawn)};\n}`;
      return holdsState ? `() => ${wrapped(drawn)}` : wrapped(drawn);
    }
    const lines = statements.map((item, i) => {
      if (item.type !== "ReturnStatement")
        return gap(statements, i) + write(item);
      if (i !== statements.length - 1) fail(item, "an early return");
      const drawn = write(item.argument);
      return `${gap(statements, i)}${part!.provided.join("")}return ${holdsState ? "() => " : ""}${wrapped(drawn)};`;
    });
    return `{\n${lines.join("")}\n}`;
  }

  const wrapped = (code: string) => (code.startsWith("{") ? `(${code})` : code);

  /** What stands between a statement and the one before it, comments too. */
  const gap = (statements: Node[], i: number) =>
    i === 0
      ? leading(statements[0]!)
      : source.slice(statements[i - 1]!.end, statements[i]!.start);

  const leading = (node: Node) => {
    const open = source.lastIndexOf("{\n", node.start);
    const between = source.slice(open + 1, node.start);
    return /^\s*(\/\/.*\s*|\/\*[\s\S]*\*\/\s*)*$/.test(between)
      ? between
      : "\n";
  };

  /** A part that draws itself, straight away or through another part, needs
      its type said, or it has none. */
  const named = (name: string) =>
    drawsItself(name) ? `${name}: ${vue("Component")}` : name;

  function declaration(node: Node): string {
    const [first] = node.declarations as Node[];
    const init = first?.init as Node | undefined;
    const name: string | undefined = first?.id.name;
    if (node.declarations.length !== 1 || !init || !name) return copy(node);

    if (isPart(init) && isPartName(name))
      return `const ${named(name)} = ${partCall(init, name)};`;
    if (part && isOmit(init)) {
      aliases.set(name, { called: `${name}()`, read: `${name}()` });
      if (!omitted(init).includes("children")) withChildren.add(name);
      return `const ${name} = () => ${write(init)};`;
    }
    if (part && isPartName(name) && init.type === "ArrowFunctionExpression")
      local.add(name);
    return copy(node);
  }

  /** A memo that only passes a prop on, or that reads markup. Vue draws a slot
   * again on each render, so markup is never kept. */
  function isPassing(fn: Node): boolean {
    if (fn.type !== "ArrowFunctionExpression") return false;
    if (fn.body.type === "MemberExpression" && fn.body.object.name === "props")
      return true;
    return [...walk(fn.body)].some(
      (node) =>
        node.type === "MemberExpression" &&
        node.object.name === "props" &&
        (node.property.name === "children" ||
          part?.markup.has(node.property.name)),
    );
  }

  function call(node: Node): string {
    const name: string | undefined = node.callee.name;
    const [first] = node.arguments as Node[];

    if (name && aliases.has(name) && !node.arguments.length)
      return aliases.get(name)!.called;
    if (name === "createMemo" && (isDrawing || isPassing(first!)))
      return write(first!);
    if (name === "children" && first) return write(first);
    if (name === "untrack") return `(${write(first!)})()`;
    if (name === "createUniqueId") return `${vue("useId")}()`;
    if (name && HELPERS.has(name)) fromPart.add(name);

    if (part && isChildren(node.callee)) {
      part.usesSlots = true;
      return `slots.default?.(${node.arguments.map((item: Node) => (bare(item).type === "Identifier" ? bare(item).name : write(item))).join(", ")})`;
    }
    return copy(node);
  }

  function imports(node: Node): string {
    const from: string = node.source.value;
    if (SOLID.has(from)) return "";
    return (
      source.slice(node.start, node.source.start) +
      quote(moduleOf(from)) +
      source.slice(node.source.end, node.end)
    );
  }

  function typeReference(node: Node): string {
    const name = text(node.typeName);
    const [argument] = (node.typeArguments?.params ?? []) as Node[];

    const limit = limits.get(name);
    if (limit) return limit;
    if (name === "Attrs" && isAttrs(types.get(name))) return attrs();
    if (name.startsWith("JSX.")) return jsxType(node, name);

    if (name === "ParentProps") return argument ? write(argument) : "object";
    if (name === "Accessor" && isSlotType) return write(argument!);
    if (name === "Accessor") return `(() => ${write(argument!)})`;
    if (name === "ComponentProps") return propsType(argument!);
    if (name === "Component" && !argument) return vue("Component");
    return copy(node);
  }

  function jsxType(node: Node, name: string): string {
    if (name === "JSX.HTMLAttributes") return attrs();
    if (name === "JSX.Element") {
      fromComponent.add("Child");
      return "Child";
    }
    if (name === "JSX.Ref")
      return `((el: ${write(node.typeArguments.params[0])}) => void)`;

    const type = VUE_TYPES[name];
    return type ? vue(type) : fail(node, `the type ${name}`);
  }

  /** The props of a component, or the attributes of an element. */
  function propsType(target: Node): string {
    if (target.type === "TSTypeQuery") {
      fromComponent.add("PropsOf");
      return `PropsOf<${text(target)}>`;
    }
    const type = ATTRIBUTES[target.literal.value];
    return type ? vue(type) : attrs();
  }

  /** A short name for an element's attributes, which Vue's helper has too. */
  const isAttrs = (type: Node | undefined) =>
    type?.type === "TSTypeReference" &&
    text(type.typeName) === "JSX.HTMLAttributes";

  function attrs(): string {
    fromComponent.add("Attrs");
    return "Attrs";
  }

  function write(node: Node): string {
    switch (node.type) {
      case "JSXElement":
        return element(node);
      case "JSXFragment":
        return `[${childrenList(node.children).join(", ")}]`;
      case "ImportDeclaration":
      case "ExportAllDeclaration":
        return imports(node);
      case "ExportNamedDeclaration":
        return node.source ? imports(node) : copy(node);
      case "FunctionDeclaration":
        return isPart(node) && isPartName(node.id?.name)
          ? `const ${named(node.id.name)} = ${partCall(node, node.id.name)};`
          : copy(node);
      case "ExportDefaultDeclaration": {
        const { declaration: fn } = node;
        return isPart(fn)
          ? `${write(fn)}\nexport default ${fn.id.name};`
          : copy(node);
      }
      case "ArrowFunctionExpression":
        return isPart(node) ? partCall(node, "Part") : copy(node);
      case "TSTypeAliasDeclaration":
        return node.id.name === "Attrs" && isAttrs(node.typeAnnotation)
          ? ""
          : copy(node);
      case "VariableDeclaration":
        return declaration(node);
      case "CallExpression":
        return call(node);
      case "TSPropertySignature": {
        isSlotType = node.key.name === "children";
        const member = copy(node);
        isSlotType = false;
        return member;
      }
      case "TSTypeReference":
        return typeReference(node);
      case "MemberExpression":
        if (part && isChildren(node)) return slotValue();
        if (owner && node.property.name === "currentTarget")
          return `(${text(node)} as ${ELEMENTS[owner] ?? "HTMLElement"})`;
        if (
          node.object.name === "props" &&
          propOf(node.property.name) !== node.property.name
        )
          return `props.${propOf(node.property.name)}`;
        if (!node.computed)
          return (
            source.slice(node.start, node.start) +
            write(node.object) +
            source.slice(node.object.end, node.end)
          );
        return copy(node);
      case "Property":
        if (node.shorthand && node.value.type === "Identifier") {
          const value = write(node.value);
          return value === node.key.name ? value : `${node.key.name}: ${value}`;
        }
        return node.computed || node.value.type.startsWith("TS")
          ? copy(node)
          : source.slice(node.start, node.value.start) + write(node.value);
      case "Identifier":
        if (node.typeAnnotation) return copy(node);
        return aliases.get(node.name)?.read ?? text(node);
      default:
        return copy(node);
    }
  }

  const body = copy(program);
  const line = (names: Set<string>, from: string) => {
    if (!names.size) return "";
    const isTypeOnly = [...names].every((name) => TYPE_NAMES.has(name));
    const list = [...names].map(isTypeOnly ? String : importName).sort();
    return `import ${isTypeOnly ? "type " : ""}{ ${list.join(", ")} } from ${quote(from)};\n`;
  };
  const top =
    line(fromVue, "vue") +
    line(fromComponent, `${helpers}/component.ts`) +
    line(fromPart, `${helpers}/part.ts`);
  return insertImports(body, top);
}

const TYPE_NAMES = new Set([
  "Attrs",
  "Child",
  "Component",
  "PropsOf",
  "CSSProperties",
  "AnchorHTMLAttributes",
  "ButtonHTMLAttributes",
  "DialogHTMLAttributes",
  "VideoHTMLAttributes",
]);
const importName = (name: string) =>
  TYPE_NAMES.has(name) ? `type ${name}` : name;

/** After the comment that opens the file; the formatter sorts the rest. */
function insertImports(code: string, lines: string): string {
  const [comment = ""] = /^(\/\/.*\n)*\n?/.exec(code) ?? [];
  return comment + lines + code.slice(comment.length);
}
