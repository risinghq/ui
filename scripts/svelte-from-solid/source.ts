// What the translator asks of a Solid module: its syntax tree, and what
// TypeScript knows about a name or a value in it.

import {
  SyntaxKind,
  isArrayLiteralExpression,
  isArrowFunction,
  isAsExpression,
  isBlock,
  isCallExpression,
  isFunctionDeclaration,
  isFunctionExpression,
  isNonNullExpression,
  isObjectLiteralExpression,
  isParenthesizedExpression,
  isReturnStatement,
  isSatisfiesExpression,
  isVariableDeclaration,
  type ArrowFunction,
  type Expression,
  type FunctionExpression,
  type Node,
  type SourceFile,
} from "typescript/ast";
import {
  API,
  TypeFlags,
  type Checker,
  type Type,
  type UnionType,
} from "typescript/sync";

export type Source = {
  /** Where its Svelte files go, as a path from packages/svelte without an
   * ending, such as "src/tabs". */
  name: string;
  /** The Solid module, as a path from the root of the repository. */
  path: string;
  file: SourceFile;
  checker: Checker;
};

/** Opens the project the Solid parts are checked in. */
export function openSolid(root: string) {
  const api = new API({ cwd: root });
  const config = `${root}/tsconfig.solid.json`;
  const snapshot = api.createSnapshot({ openProjects: [config] });
  const project = snapshot.getConfiguredProject(config);
  if (!project) throw new Error(`${config} did not open`);

  return {
    source(path: string, name: string): Source {
      const file = project.program.getSourceFile(`${root}/${path}`);
      if (!file) throw new Error(`${path} is not in the Solid project`);
      return { name, path, file, checker: project.checker };
    },
    close: () => api.close(),
  };
}

export const textOf = (node: Node, { file }: Source) => node.getText(file);

/** A construct with no Svelte form here. */
export function refuse(node: Node, source: Source, why: string): never {
  const start = node.getStart(source.file);
  const line = source.file.text.slice(0, start).split("\n").length;
  const text = textOf(node, source).replaceAll(/\s+/g, " ").slice(0, 90);
  throw new Error(`${source.path}:${line}: ${why}: ${text}`);
}

export type Fn = ArrowFunction | FunctionExpression;

export const isFn = (node: Node | undefined): node is Fn =>
  node !== undefined && (isArrowFunction(node) || isFunctionExpression(node));

/** The expression without parentheses and type assertions. */
export function bare(node: Expression): Expression {
  const isWrapped =
    isParenthesizedExpression(node) ||
    isAsExpression(node) ||
    isSatisfiesExpression(node) ||
    isNonNullExpression(node);
  return isWrapped ? bare(node.expression) : node;
}

/** Whether `test` holds for the node or one inside it. */
export function some(node: Node, test: (node: Node) => boolean): boolean {
  if (test(node)) return true;
  let found = false;
  node.forEachChild((child) => {
    found ||= some(child, test);
  });
  return found;
}

export const isMarkup = (node: Node) =>
  node.kind === SyntaxKind.JsxElement ||
  node.kind === SyntaxKind.JsxSelfClosingElement ||
  node.kind === SyntaxKind.JsxFragment;

export const hasMarkup = (node: Node) => some(node, isMarkup);

/** What the function gives back, from each of its own returns. */
function returned(body: Node): Expression[] {
  if (!isBlock(body)) return [body as Expression];
  const found: Expression[] = [];
  const visit = (node: Node) => {
    if (isFn(node) || isFunctionDeclaration(node)) return;
    if (isReturnStatement(node) && node.expression) found.push(node.expression);
    node.forEachChild(visit);
  };
  body.forEachChild(visit);
  return found;
}

/** Whether the value only holds markup, as an object with a `content` does. */
function holdsMarkup(given: Expression): boolean {
  const node = bare(given);
  if (isFn(node) || isObjectLiteralExpression(node)) return true;
  if (isArrayLiteralExpression(node))
    return node.elements.length > 0 && node.elements.every(holdsMarkup);
  if (!isCallExpression(node)) return false;
  const fn = node.arguments.find((item) => isFn(item));
  return isFn(fn) && hasMarkup(fn.body) && !drawsMarkup(fn.body);
}

/** Whether a function with this body gives back markup. */
export function drawsMarkup(body: Node): boolean {
  if (!hasMarkup(body)) return false;
  return returned(body).some((value) => !holdsMarkup(value));
}

/** Whether the function draws: with markup of its own, or by a call to a
 * function of the module that does. */
export const isDrawing = (fn: Fn, source: Source): boolean =>
  drawsMarkup(fn.body) ||
  returned(fn.body).some((value) => {
    const node = bare(value);
    return isCallExpression(node) && isDrawer(node.expression, source);
  });

/** Whether the name is a function of this module that gives back markup. */
export function isDrawer(name: Node, source: Source): boolean {
  const symbol = source.checker.getSymbolAtLocation(name);
  return (symbol?.declarations ?? []).some((handle) => {
    if (String(handle.path) !== String(source.file.path)) return false;
    const declaration = handle.resolve();
    if (!declaration) return false;
    if (isFunctionDeclaration(declaration))
      return declaration.body !== undefined && drawsMarkup(declaration.body);
    if (!isVariableDeclaration(declaration)) return false;
    const value = declaration.initializer && bare(declaration.initializer);
    return isFn(value) && drawsMarkup(value.body);
  });
}

const PLAIN =
  TypeFlags.StringLike |
  TypeFlags.NumberLike |
  TypeFlags.BigIntLike |
  TypeFlags.Undefined |
  TypeFlags.Null |
  TypeFlags.Void;

const membersOf = (type: Type): readonly Type[] =>
  type.flags & TypeFlags.Union ? (type as UnionType).getTypes() : [type];

const every = (type: Type, flags: number) =>
  membersOf(type).every((member) => member.flags & flags);

export const typeOf = (node: Node, { checker }: Source) =>
  checker.getTypeAtLocation(node);

/** Whether the value prints as itself: text, a number or nothing. */
export const isPlain = (node: Node, source: Source) =>
  every(typeOf(node, source), PLAIN);

// oxlint-disable-next-line oxc/bad-bitwise-operator -- These are flags.
const PRIMITIVE = PLAIN | TypeFlags.BooleanLike;

export const isPrimitive = (type: Type) => every(type, PRIMITIVE);

/** Whether the value can be text, a number, a boolean or nothing. */
export const canBePrimitive = (type: Type) =>
  membersOf(type).some((member) => member.flags & PRIMITIVE);

/** Whether the value can be `true` or `false`. */
export const canBeBoolean = (node: Node, source: Source) =>
  membersOf(typeOf(node, source)).some(
    (member) => member.flags & TypeFlags.BooleanLike,
  );

/** Where the name was declared: the paths of its files. */
export function declaredIn(node: Node, { checker }: Source): string[] {
  const symbol = checker.getSymbolAtLocation(node);
  return (symbol?.declarations ?? []).map(({ path }) => String(path));
}

const isDomPath = (path: string) => /@solidjs\/web|\/typescript\//.test(path);

/** A name that Solid's own DOM types declare, so not one of our props. */
export const isDomName = (node: Node, source: Source) => {
  const paths = declaredIn(node, source);
  return paths.length > 0 && paths.every(isDomPath);
};

/** Whether `props` has `name` from an element's attributes, not of its own. */
export function isDomProp(props: Type | undefined, name: string): boolean {
  const declarations = props?.getProperty(name)?.declarations ?? [];
  return (
    declarations.length > 0 &&
    declarations.every(({ path }) => isDomPath(String(path)))
  );
}
