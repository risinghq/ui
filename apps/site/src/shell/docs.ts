import type { MarkdownHeading } from "astro";

import { ENTRIES, type Entry, heading } from "./nav.ts";

type Doc = {
  Content: (props: Record<string, unknown>) => unknown;
  getHeadings: () => MarkdownHeading[];
  frontmatter: { lead?: "own" };
};

const DOCS = import.meta.glob<Doc>("../../docs/**/*.mdx", { eager: true });

export function docOf(e: Entry): Doc {
  const doc = DOCS[`../../docs/${e.source}.mdx`];
  if (!doc) throw new Error(`no page at docs/${e.source}.mdx`);
  return doc;
}

// The contents of a page: its markdown h2 and h3. Headings written as markup,
// such as those inside examples, stay out.
export const contents = (e: Entry) =>
  docOf(e)
    .getHeadings()
    .filter((h) => h.depth === 2 || h.depth === 3);

// Every page and section, for the search dialog. It is small enough to inline
// in each page, so search opens with no request.
export function searchIndex() {
  const items = ENTRIES.flatMap((e) => [
    { title: heading(e), group: e.group.title, href: e.href },
    ...contents(e)
      .filter((h) => h.slug !== "example")
      .map((h) => ({
        title: h.text,
        group: heading(e),
        href: `${e.href}#${h.slug}`,
      })),
  ]);
  return JSON.stringify(items).replaceAll("<", "\\u003c");
}
