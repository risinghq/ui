// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, a page with its pager and contents, and the blocks between
// its prose: link cards, code, examples, demos and swatches. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/docs.css";
import { startShell } from "@risinghq/ui/theme/shell";
import type { CommandData } from "@ui-sdk/vue/command";
import { h, onBeforeUnmount, onMounted, ref } from "vue";

import { Button } from "./button.ts";
import { SegmentedControl, type Choice } from "./choice.ts";
import { component, stateful, type Attrs, type Child } from "./component.ts";
import { ContextSelect, SchemeToggle, ThemeSelect } from "./prefs.ts";
import { Search } from "./search.ts";
import {
  AppHeader,
  Logo,
  Sidebar,
  SidebarLink,
  SidebarSection,
} from "./shell.ts";

export type DocsLink = { title: string; href: string };
export type DocsGroup = { title: string; pages: DocsLink[] };
export type DocsHeading = { depth: number; slug: string; text: string };

export type DocsHeaderProps = {
  /** The site's name, beside the logo mark. */
  name: string;
  search: CommandData;
  /** Shown while the search is empty. */
  suggestions?: CommandData;
  /** Offers the size context select, for a kit that documents both. */
  contexts?: boolean;
  repository?: string;
};

export const DocsHeader = stateful<DocsHeaderProps>(
  "DocsHeader",
  (props) => {
    let stop: (() => void) | undefined;
    onMounted(() => {
      stop = startShell();
    });
    onBeforeUnmount(() => stop?.());
    return () => {
      const { name, search, suggestions, contexts, repository } = props();
      return h(AppHeader, null, () => [
        h(Logo, { href: "/" }, () => [
          h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, [
            h("rect", { x: "1", y: "1", width: "14", height: "14", rx: "3" }),
          ]),
          name,
        ]),
        h("div", { class: "app-actions" }, [
          h(Search, {
            items: search,
            emptyItems: suggestions,
            placeholder: "Search the docs",
          }),
          contexts ? h(ContextSelect) : null,
          h(ThemeSelect),
          h(SchemeToggle),
          repository
            ? h(
                "a",
                {
                  class: "docs-repository",
                  "data-slot": "button",
                  "data-size": "sm",
                  href: repository,
                },
                "GitHub",
              )
            : null,
        ]),
      ]);
    };
  },
  ["contexts"],
);

export type DocsSidebarProps = { groups: DocsGroup[]; current: string };

export const DocsSidebar = component<DocsSidebarProps>(({ groups, current }) =>
  h(Sidebar, { "aria-label": "Contents" }, () =>
    groups.map((group) =>
      h(SidebarSection, { key: group.title, title: group.title }, () =>
        group.pages.map((page) =>
          h(
            SidebarLink,
            { key: page.href, href: page.href, current: page.href === current },
            () => page.title,
          ),
        ),
      ),
    ),
  ),
);

export type DocsPageProps = {
  group: string;
  title: string;
  lead?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
};

const pager = (prev?: DocsLink, next?: DocsLink) =>
  h("nav", { class: "doc-pager", "aria-label": "Previous and next page" }, [
    prev
      ? h("a", { href: prev.href, rel: "prev" }, [
          h("small", "Previous"),
          prev.title,
        ])
      : h("span"),
    next
      ? h("a", { href: next.href, rel: "next" }, [
          h("small", "Next"),
          next.title,
        ])
      : null,
  ]);

const toc = (headings: DocsHeading[]) =>
  h("nav", { class: "doc-toc", "aria-label": "On this page" }, [
    h("p", "On this page"),
    h(
      "ul",
      headings.map((heading) =>
        h(
          "li",
          {
            key: heading.slug,
            "data-level": heading.depth === 3 ? "3" : undefined,
          },
          [h("a", { href: `#${heading.slug}` }, heading.text)],
        ),
      ),
    ),
  ]);

export const DocsPage = component<DocsPageProps>(
  ({ group, title, lead, prev, next, headings = [] }, { slots }) =>
    h("div", { class: "doc-page" }, [
      h("article", { class: "doc" }, [
        h("p", { class: "doc-group" }, group),
        h("h1", title),
        lead ? h("p", { class: "lead" }, lead) : null,
        slots.default?.(),
        pager(prev, next),
      ]),
      headings.length >= 2 ? toc(headings) : null,
    ]),
);

export type LinkCard = {
  href: string;
  title: string;
  text: string;
  /** A short label on the card's bottom edge, such as a category. */
  tag?: string;
};

/** Linked cards in one ruled panel; a short last row stretches to fill. */
export const LinkCards = component<{ items: LinkCard[] }>(({ items }) =>
  h(
    "ul",
    { class: "link-cards" },
    items.map((card) =>
      h("li", { key: card.href }, [
        h("a", { href: card.href }, [
          h("strong", card.title),
          card.text,
          card.tag ? h("small", card.tag) : null,
        ]),
      ]),
    ),
  ),
);

/** A code block. It scrolls sideways, so it takes focus for the keyboard. */
export const CodeBlock = component<Attrs>((props, { slots }) =>
  h("pre", { tabindex: 0, ...props }, slots.default?.()),
);

const codeBlock = (code: string) => h(CodeBlock, () => [h("code", code)]);

/** Code longer than this many lines starts collapsed. */
const OPEN_LINES = 24;

export type ExampleProps = {
  /** The source the preview runs, shown under it. */
  code: string;
  /** The file name over the code. */
  file?: string;
  /** Markup placed in the page as the preview. */
  html?: string;
  /** A full page shown in a fixed-height frame, so it lays out against its
   * own viewport. Used when there is no `html`. */
  src?: string;
  title?: string;
};

/** A live preview over the source that draws it. */
export const Example = component<ExampleProps>(
  ({ code, file, html, src, title }) =>
    h("div", { class: "example" }, [
      html
        ? h("div", { class: "example-preview", innerHTML: html })
        : // The frame shows a page of the same site, whose module scripts and
          // stored shell state need its own origin; a sandbox with scripts and
          // same-origin adds no protection.
          h("iframe", {
            class: "example-preview",
            src,
            title,
            loading: "lazy",
          }),
      h(
        "details",
        { class: "example-code", open: code.split("\n").length <= OPEN_LINES },
        [
          h("summary", [
            h("span", file ?? "Code"),
            !html && src ? h("a", { href: src }, "Open full page") : null,
          ]),
          codeBlock(code),
        ],
      ),
    ]),
);

/** Live components under a label bar that names them. */
export const Demo = component<{ title: string }>(({ title }, { slots }) =>
  h("section", { class: "demo" }, [h("h3", title), slots.default?.()]),
);

/** Copies `text()` to the clipboard and says so for a moment. */
export const CopyButton = stateful<{ text: () => string }>(
  "CopyButton",
  (props) => {
    const copied = ref(false);
    const copy = async () => {
      await navigator.clipboard.writeText(props().text());
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 1500);
    };
    return () =>
      h(Button, { variant: "ghost", size: "sm", onClick: copy }, () =>
        copied.value ? "Copied" : "Copy",
      );
  },
);

export type PlaygroundProps = {
  /** The live effect, or the `stage` slot. */
  stage?: Child;
  /** Fields bound to the effect's options, or the `controls` slot. */
  controls?: Child;
  /** Names the form that holds the controls. */
  label: string;
  /** Puts every control back to its first value. */
  onReset: () => void;
  /** The source that draws the effect as the controls set it. */
  code: string;
  /** Languages the code can be shown in. */
  languages: Choice[];
  language: string;
  onLanguageChange: (language: string) => void;
};

/** A live effect beside its controls, over the code that draws it. */
export const Playground = component<PlaygroundProps>(
  (
    {
      stage,
      controls,
      label,
      onReset,
      code,
      languages,
      language,
      onLanguageChange,
    },
    { slots },
  ) =>
    h("div", { class: "playground" }, [
      h("div", { class: "playground-stage" }, [stage ?? slots.stage?.()]),
      h(
        "form",
        {
          class: "playground-controls",
          "aria-label": label,
          onSubmit: (e: Event) => e.preventDefault(),
        },
        [
          controls ?? slots.controls?.(),
          h(Button, { size: "sm", onClick: () => onReset() }, () => "Reset"),
        ],
      ),
      h("div", { class: "playground-code" }, [
        h("div", { class: "playground-bar" }, [
          h(SegmentedControl, {
            "aria-label": "Language",
            options: languages,
            value: language,
            onValueChange: (v: string | null) => v && onLanguageChange(v),
          }),
          h(CopyButton, { text: () => code }),
        ]),
        codeBlock(code),
      ]),
    ]),
);

/** Colour roles as swatches, each painted from its custom property. */
export const Swatches = component<{ roles: string[] }>(({ roles }) =>
  h(
    "ul",
    { class: "swatches" },
    roles.map((role) =>
      h("li", { key: role, style: { "--swatch": `var(--${role})` } }, [
        h("code", role),
      ]),
    ),
  ),
);
