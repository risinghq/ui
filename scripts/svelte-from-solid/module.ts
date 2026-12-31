// Splits a Solid module into Svelte files: one for each part, one for what
// they share, and one that exports both under the module's name.

import {
  SyntaxKind,
  isExportDeclaration,
  isFunctionDeclaration,
  isIdentifier,
  isImportDeclaration,
  isInterfaceDeclaration,
  isNamedImports,
  isNamespaceImport,
  isTypeAliasDeclaration,
  isVariableStatement,
  type ExportDeclaration,
  type FunctionDeclaration,
  type ImportDeclaration,
  type Node,
  type ParameterDeclaration,
  type Statement,
} from "typescript/ast";

import type { Code, Names, Origin } from "./code.ts";
import { Markup } from "./markup.ts";
import {
  bare,
  hasMarkup,
  isFn,
  refuse,
  textOf,
  typeOf,
  type Fn,
  type Source,
} from "./source.ts";

type Files = Map<string, string>;

/** A function of the module that is a part. */
type Part = {
  name: string;
  statement: Statement;
  node: Fn | FunctionDeclaration;
};

const nameIsPart = (name: string) => /^[A-Z][a-zA-Z0-9]*$/.test(name);

function partOf(statement: Statement, source: Source): Part | undefined {
  if (isFunctionDeclaration(statement) && statement.name) {
    const name = textOf(statement.name, source);
    const type = source.checker.typeToString(typeOf(statement.name, source));
    // A part that returns null, such as `Toaster`, works beside the page.
    const isDrawing = hasMarkup(statement) || /=> (.*Element|null)/.test(type);
    return nameIsPart(name) && isDrawing
      ? { name, statement, node: statement }
      : undefined;
  }
  if (!isVariableStatement(statement)) return undefined;
  const [declaration] = statement.declarationList.declarations;
  const value = declaration?.initializer && bare(declaration.initializer);
  if (!declaration || !isFn(value) || !hasMarkup(value)) return undefined;
  const name = textOf(declaration.name, source);
  return nameIsPart(name) ? { name, statement, node: value } : undefined;
}

const hasModifier = (statement: Statement, keyword: SyntaxKind) =>
  ((statement as { modifiers?: readonly Node[] }).modifiers ?? []).some(
    ({ kind }) => kind === keyword,
  );

const isExported = (statement: Statement) =>
  hasModifier(statement, SyntaxKind.ExportKeyword);

const isDefault = (statement: Statement) =>
  hasModifier(statement, SyntaxKind.DefaultKeyword);

function declaredNames(
  statement: Statement,
  source: Source,
): { name: string; isType: boolean }[] {
  const isType =
    isTypeAliasDeclaration(statement) || isInterfaceDeclaration(statement);
  if (isType) return [{ name: textOf(statement.name, source), isType }];
  if (isFunctionDeclaration(statement))
    return [{ name: textOf(statement.name!, source), isType }];
  if (!isVariableStatement(statement)) return [];
  return statement.declarationList.declarations.flatMap((declaration) =>
    (textOf(declaration.name, source).match(/[\w$]+/g) ?? []).map((name) => ({
      name,
      isType,
    })),
  );
}

/** The module's path here: from the packages, or from packages/svelte. */
function moduleOf(from: string, name: string): string {
  if (!from.startsWith("."))
    return from.replace(/^(@ui-sdk|@risinghq\/ui)\/solid/, "$1/svelte");
  const folder = name.includes("/") ? name.replace(/\/[^/]*$/, "/") : "";
  const path = new URL(from, `file:///${folder}`).pathname.slice(1);
  return `./${path.replace(/\.tsx$/, ".ts")}`;
}

const fromOf = (node: { moduleSpecifier?: Node }) =>
  (node.moduleSpecifier as unknown as { text: string }).text;

function importedNames(node: ImportDeclaration, source: Source): Names {
  const names: Names = new Map();
  const clause = node.importClause;
  if (!clause) return names;

  const from = moduleOf(fromOf(node), source.name);
  const isTypes = /^import\s+type\b/.test(textOf(node, source));
  const add = (name: string, imported: string, isType = isTypes) =>
    names.set(name, { from, imported, isType });

  if (clause.name) add(textOf(clause.name, source), "default");
  const bindings = clause.namedBindings;
  if (bindings && isNamespaceImport(bindings))
    add(textOf(bindings.name, source), "*");
  if (bindings && isNamedImports(bindings))
    for (const item of bindings.elements) {
      const name = textOf(item.name, source);
      const imported = item.propertyName
        ? textOf(item.propertyName, source)
        : name;
      const isType = isTypes || textOf(item, source).startsWith("type ");
      add(name, imported, isType);
    }
  return names;
}

/** `from` as `file` writes it; both are paths from packages/svelte/src. */
function relative(from: string, file: string): string {
  if (!from.startsWith("./")) return from;
  const target = from.slice(2).split("/");
  const own = file.split("/");
  while (target.length > 1 && own.length > 1 && target[0] === own[0]) {
    target.shift();
    own.shift();
  }
  return (
    (own.length > 1 ? "../".repeat(own.length - 1) : "./") + target.join("/")
  );
}

function importLines(used: Map<string, Origin>, file: string): string {
  const byModule = new Map<string, string[]>();
  const lines: string[] = [];
  for (const [name, { from, imported, isType }] of used) {
    const path = JSON.stringify(relative(from, file));
    const type = isType ? "type " : "";
    if (imported === "default")
      lines.push(`import ${type}${name} from ${path};`);
    else if (imported === "*")
      lines.push(`import ${type}* as ${name} from ${path};`);
    else {
      const item = imported === name ? name : `${imported} as ${name}`;
      byModule.set(path, [...(byModule.get(path) ?? []), type + item]);
    }
  }
  for (const [path, items] of byModule)
    lines.push(
      items.every((item) => item.startsWith("type "))
        ? `import type { ${items.map((item) => item.slice(5)).join(", ")} } from ${path};`
        : `import { ${items.join(", ")} } from ${path};`,
    );
  return lines.join("\n");
}

/** A value that `text` only takes the type of is imported as a type, so the
 * browser does not load its module. */
function withTypesMarked(used: Map<string, Origin>, text: string) {
  const isRead = (name: string) =>
    new RegExp(String.raw`(?<!\btypeof )(?<![\w$.])${name}(?![\w$])`).test(
      text,
    );
  return new Map(
    [...used].map(([name, origin]) => [
      name,
      { ...origin, isType: origin.isType || !isRead(name) },
    ]),
  );
}

/** The comment above a declaration, as text. */
function remarkOf(statement: Statement, source: Source): string {
  const { text } = source.file;
  const above = text.slice(statement.pos, statement.getStart(source.file));
  const [remark] = above.match(/\/\*\*[\s\S]*?\*\/\s*$/) ?? [];
  if (!remark) return "";
  const lines = remark.replaceAll(/^\/\*\*|\*\/\s*$/g, "").split("\n");
  return lines
    .map((line) => line.replace(/^\s*\* ?/, "").trim())
    .join("\n")
    .trim();
}

const genericsOf = (node: Fn | FunctionDeclaration, code: Code) =>
  (node.typeParameters ?? [])
    .map((parameter) => code.print(parameter))
    .join(", ")
    .replaceAll('"', "'");

const capital = (name: string) => name[0]!.toUpperCase() + name.slice(1);

/** The props whose change the part reports: `open` when it has an
 * `onOpenChange` too. The `onSlotChange` of every element is the DOM's. */
function boundNames(type: Node, source: Source): string[] {
  const { checker } = source;
  const names = checker
    .getPropertiesOfType(typeOf(type, source))
    .map((symbol) => symbol.name)
    .filter((name) => name !== "onSlotChange");
  const given = new Set(names);
  return names.filter((name) => given.has(`on${capital(name)}Change`));
}

/** The props with bound ones among them. Beside a variable called `props`,
 * Svelte would read `$props` as the value of a store. */
const BOUND_PROPS = "partProps";

/** The part's props. Each of the `bound` ones can be bound, as in
 * `bind:open`. */
function propsLine(
  props: ParameterDeclaration,
  bound: string[],
  code: Code,
  source: Source,
): string {
  const type = code.print(props.type!);
  if (bound.length === 0)
    return `const ${textOf(props.name, source)}: ${type} = $props();`;

  const taken = bound.map(
    (key) =>
      `${key}: bound${capital(key)} = $bindable(), on${capital(key)}Change: tell${capital(key)},`,
  );
  const states = bound.map((key) => {
    const own = `bound${capital(key)}`;
    return `${key}: { get: () => ${own}, set: (next) => (${own} = next), tell: () => tell${capital(key)} },`;
  });
  return `let { ${taken.join(" ")} ...given }: ${type} = $props();
const ${BOUND_PROPS} = ${code.runtime("withBound")}<${type}>(given, { ${states.join(" ")} });`;
}

type Written = { source: Source; names: Names; css: string[]; heading: string };

/** One part as its own Svelte file. */
function writePart(part: Part, file: string, module: Written): string {
  const { source } = module;
  const markup = new Markup(source, module.names);
  const [props] = part.node.parameters;
  const bound =
    props && isIdentifier(props.name) ? boundNames(props.type!, source) : [];
  if (bound.length > 0) markup.rename(props!.name, BOUND_PROPS);

  const { script, markup: drawn } = markup.part(part.node);
  const given = props && propsLine(props, bound, markup, source);
  const generics = genericsOf(part.node, markup);

  const all = markup.rootSnippets + drawn;
  const uid = script.includes("${uid}") ? "const uid = $props.id();" : "";
  const code = [
    [importLines(markup.used, file), ...module.css].filter(Boolean).join("\n"),
    [given, uid, script, ...markup.tail].filter(Boolean).join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");

  const remark = remarkOf(part.statement, source);
  const about = remark ? `<!-- @component\n${remark}\n-->\n` : "";
  const open = generics
    ? `<script lang="ts" generics="${generics}">`
    : `<script lang="ts">`;
  const block = code ? `${open}\n${code}\n</script>\n\n` : "";
  return `<!-- ${module.heading} -->\n${about}${block}${all}\n`;
}

/** Whether the statements put markup, or text in its place, in the file. */
function needsMarkup(statements: Statement[], source: Source, names: Names) {
  const trial = new Markup(source, names);
  for (const statement of statements)
    if (!trial.drawnStatement(statement)) trial.print(statement);
  return trial.rootSnippets !== "";
}

/** Types, constants and helpers, all of them exported to the parts. Markup
 * among them needs a Svelte file, whose module script exports the same. */
function writeShared(
  statements: Statement[],
  file: string,
  module: Written,
  isWhole: boolean,
): string {
  const { source, names } = module;
  const code = new Markup(source, names);
  const drawn: string[] = [];
  const text = statements.map((statement) => {
    if (code.drawnStatement(statement)) {
      drawn.push(...declaredNames(statement, source).map(({ name }) => name));
      return "";
    }
    const above = source.file.text.slice(
      statement.pos,
      statement.getStart(source.file),
    );
    const isOpen = isWhole || isExported(statement);
    return `${above}${isOpen ? "" : "export "}${code.print(statement)}`;
  });
  if (drawn.length > 0) text.push(`\nexport { ${drawn.join(", ")} };`);

  const own = new Set(
    statements
      .flatMap((item) => declaredNames(item, source))
      .map(({ name }) => name),
  );
  for (const name of own) code.used.delete(name);
  const css = isWhole ? module.css : [];
  const used = withTypesMarked(code.used, text.join("") + code.rootSnippets);
  const imports = [importLines(used, file), ...css].filter(Boolean);
  const script = `${imports.join("\n")}\n${text.join("")}\n`;
  return file.endsWith(".svelte")
    ? `<!-- ${module.heading} -->\n<script module lang="ts">\n${script}</script>\n\n${code.rootSnippets}\n`
    : `// ${module.heading}\n${script}`;
}

const isReexport = (statement: Statement) =>
  isExportDeclaration(statement) && statement.moduleSpecifier !== undefined;

/** `export { Name }` of an imported name, straight from where it comes. */
function writePassedOn(
  statement: ExportDeclaration,
  source: Source,
  names: Names,
): string[] {
  const isTypes = /^export\s+type\b/.test(textOf(statement, source));
  return textOf(statement.exportClause!, source)
    .replaceAll(/[{}]/g, "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const name = item.replace(/^type\s+/, "");
      const origin = names.get(name);
      if (!origin)
        return refuse(statement, source, "an export of its own name");
      const type = isTypes || origin.isType || item !== name ? "type " : "";
      const from = relative(origin.from, `${source.name}.ts`);
      return `export ${type}{ ${origin.imported === name ? name : `${origin.imported} as ${name}`} } from "${from}";`;
    });
}

function writeReexport(statement: Statement, source: Source): string {
  const from = fromOf(statement as unknown as { moduleSpecifier: Node });
  return textOf(statement, source).replace(from, (path) =>
    path
      .replace("@ui-sdk/solid", "@ui-sdk/svelte")
      .replace(/^(\..*)\.tsx$/, "$1.ts"),
  );
}

/** Every Svelte file of a Solid module, by its path in packages/svelte/src. */
export function translate(source: Source, heading: string): Files {
  const { name, file } = source;
  const names: Names = new Map();
  const css: string[] = [];
  const parts: Part[] = [];
  const shared: Statement[] = [];
  const reexports: string[] = [];

  for (const statement of file.statements) {
    if (isImportDeclaration(statement)) {
      if (!statement.importClause) css.push(textOf(statement, source));
      for (const [key, origin] of importedNames(statement, source))
        names.set(key, origin);
      continue;
    }
    if (isReexport(statement)) {
      reexports.push(writeReexport(statement, source));
      continue;
    }
    if (isExportDeclaration(statement)) {
      reexports.push(...writePassedOn(statement, source, names));
      continue;
    }
    const part = partOf(statement, source);
    if (part) parts.push(part);
    else shared.push(statement);
  }

  const isDrawn = needsMarkup(shared, source, names);
  const sharedFile = `${name}/shared.${isDrawn ? "svelte" : "ts"}`;
  for (const part of parts)
    names.set(part.name, {
      from: `./${name}/${part.name}.svelte`,
      imported: "default",
      isType: false,
    });
  const sharedNames = shared.flatMap((statement) =>
    declaredNames(statement, source).map((declared) => ({
      ...declared,
      isOpen: isExported(statement),
    })),
  );
  for (const { name: own, isType } of sharedNames)
    names.set(own, { from: `./${sharedFile}`, imported: own, isType });

  const written: Written = { source, names, css, heading };
  const files: Files = new Map();
  if (parts.length === 0 && !isDrawn) {
    const whole = writeShared(shared, `${name}.ts`, written, true);
    return files.set(`${name}.ts`, `${whole}\n${reexports.join("\n")}\n`);
  }

  for (const part of parts) {
    const path = `${name}/${part.name}.svelte`;
    files.set(path, writePart(part, path, written));
  }
  if (shared.length > 0)
    files.set(sharedFile, writeShared(shared, sharedFile, written, false));

  const folder = `./${name.split("/").at(-1)}`;
  const open = sharedNames.filter(({ isOpen }) => isOpen);
  const exports = [
    ...parts
      .filter(({ statement }) => isExported(statement))
      .map(({ name: own, statement }) => {
        const exported = isDefault(statement) ? "default" : `default as ${own}`;
        return `export { ${exported} } from "${folder}/${own}.svelte";`;
      }),
    open.length &&
      `export { ${open.map((item) => (item.isType ? "type " : "") + item.name).join(", ")} } from "${folder}/${sharedFile.split("/").at(-1)}";`,
    ...reexports,
  ].filter(Boolean);
  return files.set(`${name}.ts`, `// ${heading}\n\n${exports.join("\n")}\n`);
}
