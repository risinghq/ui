// Written by scripts/vue-from-solid.ts from packages/solid/src/docs.tsx.
// Change that file and run `bun run vue`.

// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, a page with its pager and contents, and the blocks between
// its prose: link cards, code, examples, demos and swatches. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import { contents } from "@risinghq/ui/contents";
import { fitExamples } from "@risinghq/ui/theme/docs";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/docs.css";
import { startShell } from "@risinghq/ui/theme/shell";
import type { CommandData } from "@ui-sdk/vue/command";

import { Button } from "./button.ts";
import { SegmentedControl, type Choice } from "./choice.ts";
import { component, type Child } from "./component.ts";
import { Contents } from "./contents.ts";
import { createSignal, given, h, onSettled, part } from "./part.ts";
import {
  ContextSelect,
  MotionToggle,
  SchemeToggle,
  ThemeSelect,
} from "./prefs.ts";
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

export const DocsHeader = part<DocsHeaderProps>(
  "DocsHeader",
  {
    props: ["name", "search", "suggestions", "repository"],
    booleans: ["contexts"],
  },
  (props) => {
    onSettled(() => {
      startShell();
      fitExamples();
      const toc = document.querySelector<HTMLElement>(".ui-doc-toc");
      return toc ? contents(toc) : undefined;
    });
    return () =>
      h(AppHeader, null, () => [
        h(Logo, { href: "/" }, () => [
          h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, [
            h("rect", { x: "1", y: "1", width: "14", height: "14", rx: "3" }),
          ]),
          props.name,
        ]),
        h("div", { class: "ui-app-actions" }, [
          h(Search, {
            items: props.search,
            emptyItems: props.suggestions,
            placeholder: "Search the docs",
          }),
          props.contexts ? h(ContextSelect) : null,
          h(ThemeSelect),
          h(SchemeToggle),
          h(MotionToggle),
          given(props.repository, (href) =>
            h(
              "a",
              {
                class: "ui-docs-repository",
                "data-slot": "button",
                "data-size": "sm",
                href,
              },
              "GitHub",
            ),
          ),
        ]),
      ]);
  },
);

export const DocsSidebar = component<{ groups: DocsGroup[]; current: string }>(
  (props) => {
    return h(Sidebar, { "aria-label": "Contents" }, () => [
      props.groups.map((group) =>
        h(SidebarSection, { title: group.title }, () => [
          group.pages.map((page) =>
            h(
              SidebarLink,
              { href: page.href, current: page.href === props.current },
              () => [page.title],
            ),
          ),
        ]),
      ),
    ]);
  },
);

export type DocsPageProps = {
  group: string;
  title: string;
  lead?: string;
  /** A line in small print under the lead, such as the page's byte cost. */
  note?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
};

export const DocsPage = component<DocsPageProps>((props, { slots }) => {
  const headings = () => props.headings ?? [];
  return h("div", { class: "ui-doc-page" }, [
    h("article", { class: "ui-doc" }, [
      h("p", { class: "ui-doc-group" }, [props.group]),
      h("h1", null, [props.title]),
      props.lead ? h("p", { class: "ui-lead" }, [props.lead]) : null,
      props.note ? h("p", { class: "ui-doc-note" }, [props.note]) : null,
      slots.default?.(),
      h(Pager, { prev: props.prev, next: props.next }),
    ]),
    headings().length >= 2 ? h(Toc, { headings: headings() }) : null,
  ]);
});

const Pager = component<{ prev?: DocsLink; next?: DocsLink }>((props) => {
  return h(
    "nav",
    { class: "ui-doc-pager", "aria-label": "Previous and next page" },
    [
      given(
        props.prev,
        (page) =>
          h("a", { href: page.href, rel: "prev" }, [
            h("small", null, "Previous"),
            page.title,
          ]),
        () => h("span"),
      ),
      given(props.next, (page) =>
        h("a", { href: page.href, rel: "next" }, [
          h("small", null, "Next"),
          page.title,
        ]),
      ),
    ],
  );
});

// DocsHeader marks the current heading, since the page renders static.
const Toc = component<{ headings: DocsHeading[] }>((props) => {
  return h(Contents, {
    class: "ui-doc-toc",
    items: props.headings.map((heading) => ({
      href: `#${heading.slug}`,
      label: heading.text,
      level: heading.depth === 3 ? 3 : 2,
    })),
  });
});

export type LinkCard = {
  href: string;
  title: string;
  text: string;
  /** A short label on the card's bottom edge, such as a category. */
  tag?: string;
};

/** Linked cards in one ruled panel; a short last row stretches to fill. */
export const LinkCards = component<{ items: LinkCard[] }>((props) => {
  return h("ul", { class: "ui-link-cards" }, [
    props.items.map((card) =>
      h("li", null, [
        h("a", { href: card.href }, [
          h("strong", null, [card.title]),
          card.text,
          card.tag ? h("small", null, [card.tag]) : null,
        ]),
      ]),
    ),
  ]);
});

/** Code longer than this many lines starts collapsed. */
const OPEN_LINES = 24;

export type ExampleProps = {
  /** The source the preview runs, shown under it. */
  code: string;
  /** The file name over the code. */
  file?: string;
  /** Markup placed in the page as the preview. */
  html?: string;
  /** A full page in a browser frame, laid out against its own viewport and
   * scaled to the column by fitExamples. Used when there is no `html`. */
  src?: string;
  title?: string;
};

/** A live preview over the source that draws it. */
export const Example = component<ExampleProps>((props) => {
  const open = () => props.code.split("\n").length <= OPEN_LINES;
  return h("div", { class: "ui-example" }, [
    given(
      props.html,
      (html) => h("div", { class: "ui-example-preview", innerHTML: html }),
      () => [
        h("div", { class: "ui-example-bar" }, [
          h("span", null, [props.src]),
          h("a", { href: props.src }, "Open full page"),
        ]),
        h("div", { class: "ui-example-viewport" }, [
          h("iframe", {
            class: "ui-example-frame",
            src: props.src,
            title: props.title,
            loading: "lazy",
          }),
        ]),
      ],
    ),
    h("details", { class: "ui-example-code", open: open() }, [
      h("summary", null, [h("span", null, [props.file ?? "Code"])]),
      h("pre", { tabindex: "0" }, [h("code", null, [props.code])]),
    ]),
  ]);
});

/** Live components under a label bar that names them. */
export const Demo = component<{ title: string }>((props, { slots }) => {
  return h("section", { class: "ui-demo" }, [
    h("h3", null, [props.title]),
    slots.default?.(),
  ]);
});

/** Copies `text` to the clipboard and says so for a moment. */
export const CopyButton = part<{ text: string }>(
  "CopyButton",
  { props: ["text"], booleans: [] },
  (props) => {
    // The time of the last copy; a reset only clears the copy that scheduled it,
    // so a second click keeps the label for its own full interval.
    const [copied, setCopied] = createSignal(0);
    const copy = async () => {
      await navigator.clipboard.writeText(props.text);
      const at = performance.now();
      setCopied(at);
      setTimeout(() => setCopied((c) => (c === at ? 0 : c)), 1500);
    };
    return () =>
      h(Button, { variant: "ghost", size: "sm", onClick: copy }, () => [
        copied() ? "Copied" : "Copy",
      ]);
  },
);

export type PlaygroundProps = {
  /** The live effect. */
  stage: Child;
  /** Fields bound to the effect's options. */
  controls: Child;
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
export const Playground = component<PlaygroundProps>((props) => {
  return h("div", { class: "ui-playground" }, [
    h("div", { class: "ui-playground-stage" }, [props.stage]),
    h(
      "form",
      {
        class: "ui-playground-controls",
        "aria-label": props.label,
        onSubmit: (e) => e.preventDefault(),
      },
      [
        props.controls,
        h(Button, { size: "sm", onClick: () => props.onReset() }, () => [
          "Reset",
        ]),
      ],
    ),
    h("div", { class: "ui-playground-code" }, [
      h("div", { class: "ui-playground-bar" }, [
        h(SegmentedControl, {
          "aria-label": "Language",
          options: props.languages,
          value: props.language,
          onValueChange: (v) => v && props.onLanguageChange(v),
        }),
        h(CopyButton, { text: props.code }),
      ]),
      h("pre", { tabindex: "0" }, [h("code", null, [props.code])]),
    ]),
  ]);
});

const BRAND_ROLES = [
  "surface",
  "surface-raised",
  "surface-sunken",
  "border",
  "border-strong",
  "fg",
  "fg-muted",
  "fg-subtle",
  "primary",
  "accent",
  "accent-fill",
  "accent-soft",
  "success",
  "warning",
  "danger",
];
const BRAND_SCALES: [name: string, steps: number][] = [
  ["accent", 12],
  ["neutral", 12],
  ["chart", 6],
];
const BRAND_TYPE: [role: string, sample: string][] = [
  ["display", "Ship the quiet parts"],
  ["title", "A heading for a section"],
  ["subtitle", "A heading inside a card"],
  ["body", "Body copy sits at the base size and line height."],
  ["muted", "Muted text explains a field or a figure."],
  ["eyebrow", "Group label"],
  ["mono", "bun add @risinghq/ui"],
];
const BRAND_RADII = [
  "radius-control-sm",
  "radius-control",
  "radius-field",
  "radius-chip",
  "radius-tab",
  "radius-card",
  "radius-shell",
];
const BRAND_SURFACES = ["card", "raised", "sunken", "popover", "modal"];
const BRAND_EASES = ["ease-out", "ease-in", "ease-in-out", "ease-spring"];
const BRAND_SPACE = [1, 2, 3, 4, 6, 8, 12, 16, 24];

/** A section of the brand sheet: a label beside its specimens. */
const BrandRow = component<{ title: string }>((props, { slots }) => {
  return h("section", { class: "ui-brand-row" }, [
    h("h3", null, [props.title]),
    h("div", null, [slots.default?.()]),
  ]);
});

/**
 * The page's brand drawn from its tokens: colour, type, shape, surfaces,
 * controls, motion and spacing. It reads the cascade where it is placed, so a
 * project that mounts it shows its own tokens.
 */
export function BrandSheet() {
  return h("div", { class: "ui-brand-sheet" }, [
    h(BrandRow, { title: "Colour" }, () => [
      h(Swatches, { roles: BRAND_ROLES }),
      h(Scales),
    ]),
    h(BrandRow, { title: "Type" }, () => [h(TypeRoles)]),
    h(BrandRow, { title: "Shape" }, () => [h(Radii)]),
    h(BrandRow, { title: "Surfaces" }, () => [h(SurfaceTiles)]),
    h(BrandRow, { title: "Controls" }, () => [
      h("div", { class: "ui-brand-controls", inert: true }, [
        h("div", { class: "ui-cluster" }, [
          h(
            "button",
            { "data-slot": "button", "data-variant": "primary" },
            "Save",
          ),
          h("button", { "data-slot": "button" }, "Cancel"),
          h(
            "button",
            { "data-slot": "button", "data-variant": "outline" },
            "Export",
          ),
          h(
            "button",
            { "data-slot": "button", "data-variant": "ghost" },
            "Skip",
          ),
          h(
            "button",
            { "data-slot": "button", "data-variant": "danger" },
            "Delete",
          ),
        ]),
        h("div", { class: "ui-cluster" }, [
          h("button", { "data-slot": "button", "data-size": "sm" }, "Small"),
          h("button", { "data-slot": "button" }, "Default"),
          h("button", { "data-slot": "button", "data-size": "lg" }, "Large"),
        ]),
        h("div", { class: "ui-cluster" }, [
          h("input", { "data-slot": "input", placeholder: "Search invoices" }),
          h("span", { "data-slot": "checkbox", "data-checked": "" }, [
            h("span", {
              "data-slot": "checkbox-indicator",
              "data-checked": "",
            }),
          ]),
          h("span", { "data-slot": "switch", "data-checked": "" }, [
            h("span", { "data-slot": "switch-thumb", "data-checked": "" }),
          ]),
        ]),
        h("div", { "data-slot": "tabs-list" }, [
          h(
            "button",
            { "data-slot": "tabs-tab", "data-selected": "" },
            "Overview",
          ),
          h("button", { "data-slot": "tabs-tab" }, "Activity"),
          h("button", { "data-slot": "tabs-tab" }, "Settings"),
        ]),
        h("ul", { class: "ui-brand-nav" }, [
          h("li", { "aria-current": "page" }, "Invoices"),
          h("li", null, "Customers"),
        ]),
        h("div", { class: "ui-cluster" }, [
          h("span", { "data-slot": "badge" }, "Draft"),
          h("span", { "data-slot": "badge", "data-tone": "accent" }, "New"),
          h("span", { "data-slot": "badge", "data-tone": "success" }, "Paid"),
          h(
            "span",
            { "data-slot": "badge", "data-tone": "warning" },
            "Overdue",
          ),
          h("span", { "data-slot": "badge", "data-tone": "danger" }, "Failed"),
        ]),
      ]),
    ]),
    h(BrandRow, { title: "Motion" }, () => [h(Eases)]),
    h(BrandRow, { title: "Spacing" }, () => [h(SpaceSteps)]),
  ]);
}

/** The accent, neutral and chart scales, one swatch per step. */
export function Scales() {
  return BRAND_SCALES.map(([name, steps]) =>
    h("ol", { class: "ui-brand-scale", "aria-label": `${name} scale` }, [
      Array.from({ length: steps }, (_, i) => i + 1).map((step) =>
        h("li", { style: { "--swatch": `var(--${name}-${step})` } }, [
          h("code", null, [step]),
        ]),
      ),
    ]),
  );
}

/** A sample line in each type role. */
export function TypeRoles() {
  return h("dl", { class: "ui-brand-type" }, [
    BRAND_TYPE.map(([role, sample]) => [
      h("dt", null, [role]),
      h("dd", { "data-role": role }, [sample]),
    ]),
  ]);
}

/** A tile in each component radius. */
export function Radii() {
  return h("ul", { class: "ui-brand-tiles" }, [
    BRAND_RADII.map((radius) =>
      h("li", { style: { "--tile-radius": `var(--${radius})` } }, [
        h("code", null, [radius]),
      ]),
    ),
  ]);
}

/** A tile in each surface material. */
export function SurfaceTiles() {
  return h("ul", { class: "ui-brand-tiles" }, [
    BRAND_SURFACES.map((surface) =>
      h("li", { "data-surface": surface }, [h("code", null, [surface])]),
    ),
  ]);
}

/** A dot per easing token that crosses its track on hover or focus. */
export const Eases = component<{ names?: string[] }>((props) => {
  return h(
    "ul",
    { class: "ui-brand-motion", tabindex: "0", "aria-label": "Easing curves" },
    [
      (props.names ?? BRAND_EASES).map((ease) =>
        h("li", { style: { "--track-ease": `var(--${ease})` } }, [
          h("code", null, [ease]),
        ]),
      ),
    ],
  );
});

/** A bar per spacing step. */
export function SpaceSteps() {
  return h("ul", { class: "ui-brand-space" }, [
    BRAND_SPACE.map((step) =>
      h("li", { style: { "--step": `var(--space-${step})` } }, [
        h("code", null, [step]),
      ]),
    ),
  ]);
}

/** Colour roles as swatches, each painted from its custom property. */
export const Swatches = component<{ roles: string[] }>((props) => {
  return h("ul", { class: "ui-swatches" }, [
    props.roles.map((role) =>
      h("li", { style: { "--swatch": `var(--${role})` } }, [
        h("code", null, [role]),
      ]),
    ),
  ]);
});
