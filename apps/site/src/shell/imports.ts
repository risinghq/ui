import { docOf } from "./docs.ts";
import type { Entry } from "./nav.ts";

type Sources = Record<string, string>;

// Export name to module name, read from the source so a renamed module changes
// the page.
function modules(sources: Sources) {
  const found = new Map<string, string>();
  for (const [path, source] of Object.entries(sources)) {
    const module = path.slice(path.lastIndexOf("/") + 1, path.lastIndexOf("."));
    for (const [, name, list] of source.matchAll(
      /^export (?:(?:function|const) (\w+)|\{([^}]*)\}(?: from "[^"]+")?;)/gm,
    ))
      for (const n of name ? [name] : list!.split(",")) {
        const exported = n.split(" as ").at(-1)!.trim();
        if (exported) found.set(exported, module);
      }
  }
  return found;
}

const SOLID = modules(
  import.meta.glob<string>("../../../../packages/solid/src/*.tsx", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);
const REACT = modules(
  import.meta.glob<string>("../../../../packages/react/src/*.tsx", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);

const VUE = modules(
  import.meta.glob<string>("../../../../packages/vue/src/*.ts", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);
const SVELTE = modules(
  import.meta.glob<string>("../../../../packages/svelte/src/*.ts", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);

const DOCUMENTED = /^(?:components|patterns|effects)\/(?!index$)(.+)$/;

const pascal = (slug: string) =>
  slug.replaceAll(/(?:^|-)([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  );

function statement(names: string[], from: string) {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  if (line.length <= 80) return line;
  return `import {\n${names.map((n) => `  ${n},\n`).join("")}} from "${from}";`;
}

/** The import statements for the components a page documents, or undefined for
    a page that documents none. */
export function importsOf(e: Entry): string | undefined {
  const slug = DOCUMENTED.exec(e.source)?.[1];
  const parts =
    docOf(e).frontmatter.parts ?? (slug === undefined ? [] : [pascal(slug)]);
  if (!parts.length) return undefined;

  const byModule = new Map<string, string[]>();
  for (const part of parts) {
    const module = SOLID.get(part);
    if (!module || REACT.get(part) !== module)
      throw new Error(
        `docs/${e.source}.mdx: Solid and React do not both export "${part}". List the page's components in \`parts\`, or set \`parts: []\` for none.`,
      );
    byModule.set(module, [...(byModule.get(module) ?? []), part]);
  }

  const hasParts = (own: Map<string, string>) =>
    parts.every((part) => own.get(part) === SOLID.get(part));
  const frameworks = ["solid", "react"];
  if (hasParts(VUE)) frameworks.push("vue");
  if (hasParts(SVELTE)) frameworks.push("svelte");
  const blocks = frameworks.map((framework) =>
    [...byModule]
      .map(([module, names]) =>
        statement(names, `@risinghq/ui/${framework}/${module}`),
      )
      .join("\n"),
  );
  // One-line statements sit together; longer blocks need the gap.
  return blocks.join(blocks[0]!.includes("\n") ? "\n\n" : "\n");
}
