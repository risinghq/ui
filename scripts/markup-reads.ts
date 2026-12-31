// Fails when a Solid part reads a prop that holds markup more than once. Such
// a prop is a getter that builds its elements again at each read. The server
// and the browser then count them differently, and the page loses them when it
// comes to life. Read it once: <Show when={props.icon}>{(icon) => …}</Show>,
// or children(() => props.icon) for a prop that several places need.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { parseSync } from "vite";

type Node = { type: string; start: number; [key: string]: any };

const SOURCE = join(import.meta.dirname, "../packages/solid/src");

/** Parts that draw their children several times and want new elements. */
const ON_PURPOSE = new Set(["marquee/row.tsx: MarqueeRow reads children"]);

const isNode = (value: unknown): value is Node =>
  typeof (value as Node | null)?.type === "string";

function* within(node: Node): Generator<Node> {
  yield node;
  for (const value of Object.values(node).flat())
    if (isNode(value)) yield* within(value);
}

const files = readdirSync(SOURCE, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => {
    const text = readFileSync(join(SOURCE, file), "utf8");
    const program = parseSync(file, text).program as unknown as Node;
    return { file, text, nodes: [...within(program)] };
  });

/** The types a file can name: its own, or those of the other files. */
const types = new Map<string, Node>();
for (const { file, nodes } of files)
  for (const node of nodes)
    if (node.type === "TSTypeAliasDeclaration") {
      types.set(`${file} ${node.id.name}`, node.typeAnnotation);
      types.set(node.id.name, node.typeAnnotation);
    }

const nameOf = (type: Node): string =>
  type.typeName.type === "TSQualifiedName"
    ? `${type.typeName.left.name}.${type.typeName.right.name}`
    : type.typeName.name;

const typeNamed = (file: string, name: string) =>
  types.get(`${file} ${name}`) ?? types.get(name);

/** Whether a value of this type has elements in it. */
function hasMarkup(file: string, type: Node, seen: string[] = []): boolean {
  const inside = (inner: Node) => hasMarkup(file, inner, seen);
  if (type.type === "TSArrayType") return inside(type.elementType);
  if (type.type === "TSUnionType" || type.type === "TSIntersectionType")
    return type.types.some(inside);
  if (type.type === "TSTypeOperator" || type.type === "TSParenthesizedType")
    return inside(type.typeAnnotation);
  if (type.type === "TSTypeLiteral")
    return type.members.some(
      (member: Node) =>
        member.type === "TSPropertySignature" &&
        inside(member.typeAnnotation.typeAnnotation),
    );
  if (type.type !== "TSTypeReference") return false;

  const name = nameOf(type);
  if (name === "JSX.Element") return true;
  const own = typeNamed(file, name);
  return Boolean(own) && !seen.includes(name)
    ? hasMarkup(file, own!, [...seen, name])
    : false;
}

/** The props of a part that hold markup. */
function markupProps(file: string, type: Node, seen: string[] = []): string[] {
  const inside = (inner: Node) => markupProps(file, inner, seen);
  if (type.type === "TSUnionType" || type.type === "TSIntersectionType")
    return type.types.flatMap(inside);
  if (type.type === "TSTypeLiteral")
    return type.members
      .filter(
        (member: Node) =>
          member.type === "TSPropertySignature" &&
          hasMarkup(file, member.typeAnnotation.typeAnnotation),
      )
      .map((member: Node) => member.key.name ?? member.key.value);
  if (type.type !== "TSTypeReference") return [];

  const name = nameOf(type);
  const given = (type.typeArguments?.params ?? []) as Node[];
  const own = typeNamed(file, name);
  return [
    ...given.flatMap(inside),
    ...(own && !seen.includes(name)
      ? markupProps(file, own, [...seen, name])
      : []),
  ];
}

const problems = files.flatMap(({ file, text, nodes }) =>
  nodes.flatMap((node) => {
    const param = node.params?.[0];
    const type = param?.typeAnnotation?.typeAnnotation;
    const part = node.id?.name;
    const isPart = /^[A-Z]/.test(part ?? "") && node.body && type;
    if (!isPart || param.type !== "Identifier") return [];

    const inside = [...within(node.body)];
    // A prop that is called is a function, which draws anew by design.
    const called = new Set(
      inside
        .filter((inner) => inner.type === "CallExpression")
        .map((inner) => inner.callee),
    );
    const reads = inside.filter(
      (inner) =>
        inner.type === "MemberExpression" &&
        inner.object.type === "Identifier" &&
        inner.object.name === param.name,
    );
    return [...new Set(["children", ...markupProps(file, type)])]
      .map((prop) => ({
        prop,
        found: reads.filter(({ property }) => property.name === prop),
      }))
      .filter(({ found }) => found.length > 1)
      .filter(({ found }) => !found.some((read) => called.has(read)))
      .map(({ prop, found }) => ({
        rule: `${file}: ${part} reads ${prop}`,
        lines: found.map(
          ({ start }) => text.slice(0, start).split("\n").length,
        ),
      }))
      .filter(({ rule }) => !ON_PURPOSE.has(rule))
      .map(({ rule, lines }) => `${rule} at lines ${lines.join(", ")}`);
  }),
);

if (problems.length > 0) {
  console.error(
    `Read markup once (see scripts/markup-reads.ts):\n  ${problems.join("\n  ")}`,
  );
  process.exit(1);
}
