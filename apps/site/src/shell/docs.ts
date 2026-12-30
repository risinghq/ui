import type { ListEntry } from "@risinghq/ui/match";
import type { MarkdownHeading } from "astro";

import { ENTRIES, type Entry, heading, NAV } from "./nav.ts";

type Doc = {
  Content: (props: Record<string, unknown>) => unknown;
  getHeadings: () => MarkdownHeading[];
  /** `lead: own` drops the description lead; `page: home` drops the page
      frame, so the page writes its own hero. Astro reserves `layout`. `parts`
      names the components the page documents, when its slug does not. */
  frontmatter: { lead?: "own"; page?: "home"; parts?: string[] };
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

// The pages by group, which search suggests before the reader types.
export const searchPages: readonly ListEntry[] = NAV.map((group) => ({
  type: "group",
  label: group.title,
  items: group.pages.map((p) => ({
    value: p.href,
    label: heading(ENTRIES.find((e) => e.href === p.href)!),
  })),
}));

// Every page, and each page's sections under its heading. It is small enough
// to inline in each page, so search opens with no request.
export const searchItems: readonly ListEntry[] = [
  ...searchPages,
  ...ENTRIES.flatMap((e) => {
    const sections = contents(e).filter((h) => h.slug !== "example");
    if (!sections.length) return [];
    return [
      {
        type: "group" as const,
        label: heading(e),
        items: sections.map((h) => ({
          value: `${e.href}#${h.slug}`,
          label: h.text,
        })),
      },
    ];
  }),
];
