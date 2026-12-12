// The docs navigation: one list drives the sidebar, the pager, the search
// index and the pages. Each page renders docs/<source>.mdx inside the Doc
// layout.
export type Page = {
  title: string;
  href: string;
  description: string;
  source: string;
  // The page's h1 when it differs from its sidebar title.
  heading?: string;
};

export type Group = {
  title: string;
  pages: Page[];
};

export type Entry = Page & { group: Group };

const generated = (
  base: string,
  pages: [slug: string, title: string, description: string][],
): Page[] =>
  pages.map(([slug, title, description]) => ({
    title,
    description,
    href: `/${base}/${slug}/`,
    source: `${base}/${slug}`,
  }));

export const NAV: Group[] = [
  {
    title: "Get started",
    pages: [
      {
        title: "Introduction",
        heading: "risinghq/ui",
        href: "/",
        source: "index",
        description:
          "The shared look of every risinghq site: a theme, layout, elements, components and motion.",
      },
      {
        title: "Installation",
        href: "/installation/",
        source: "installation",
        description: "Add the repository as a dependency and import the theme.",
      },
      {
        title: "Theme",
        href: "/theme/",
        source: "theme",
        description: "The tokens, the named themes and the two contexts.",
      },
    ],
  },
  {
    title: "Layout",
    pages: [
      {
        title: "Overview",
        href: "/layout/",
        description:
          "Classes that place content and space it. They hold no colour, so a page composes them and fills them with elements and components.",
        source: "layout/index",
      },
      ...generated("layout", [
        [
          "page-header",
          "Page header",
          "The page title, a line of copy and the page's actions.",
        ],
        [
          "section-header",
          "Section header",
          "The page header's shape one level down.",
        ],
        ["toolbar", "Toolbar", "Filters on one side, actions on the other."],
        [
          "columns",
          "Columns",
          "Equal columns that drop one at a time as their box narrows.",
        ],
        ["split", "Split", "Main content beside a fixed-width aside."],
        ["bento", "Bento", "Tiles of mixed sizes on a six-column grid."],
        [
          "card-grid",
          "Card grid",
          "Cards whose titles, bodies and footers line up across a row.",
        ],
        [
          "site-shell",
          "Site shell",
          "A sticky header, the page and a footer of link columns.",
        ],
        [
          "app-frame",
          "App frame",
          "A full-window frame with a collapsible sidebar, a topbar and a side panel.",
        ],
      ]),
    ],
  },
  {
    title: "Elements",
    pages: [
      {
        title: "Overview",
        href: "/elements/",
        description:
          "Display elements that need no script. Each is markup keyed on data-slot, so plain HTML, a server template or any framework renders it.",
        source: "elements/index",
      },
      ...generated("elements", [
        ["badge", "Badge", "A short label in a pill, in any tone."],
        ["status", "Status", "A coloured dot before a label."],
        ["card", "Card", "A raised box with a header, content and footer."],
        ["stat", "Stat", "A label, a value and how it moved."],
        ["table", "Table", "Rows of data that scroll sideways on their own."],
        [
          "empty",
          "Empty state",
          "What a list shows before it has anything, with the next step.",
        ],
        [
          "loading",
          "Skeleton and spinner",
          "Placeholders while content loads.",
        ],
        [
          "snippet",
          "Snippet and kbd",
          "A command to copy and the keys to press.",
        ],
        ["note", "Note", "A callout with an optional title, in any tone."],
        ["breadcrumbs", "Breadcrumbs", "The trail to the current page."],
        [
          "description-list",
          "Description list",
          "Label and value pairs, one per row.",
        ],
        ["list", "List", "Rows of text with a badge, value or action."],
        ["meter", "Meter", "A native meter that warns as it fills."],
        ["divider", "Divider", "A rule, with or without a word."],
      ]),
    ],
  },
  {
    title: "Components",
    pages: [
      {
        title: "Overview",
        href: "/components/",
        description:
          "@ui-sdk behaviour, painted by the theme. The same CSS styles these parts in React, Solid, Svelte and Vue.",
        source: "components/index",
      },
      ...generated("components", [
        ["button", "Button", "Actions in four variants and three sizes."],
        [
          "field",
          "Field",
          "A labelled input or textarea with its help text and error.",
        ],
        [
          "checkbox",
          "Checkbox and switch",
          "Checkboxes, switches and radio groups.",
        ],
        ["select", "Select and menu", "Pick one value, or run one command."],
        ["overlays", "Overlays", "Dialogs, popovers, tooltips and toasts."],
        ["tabs", "Tabs and accordion", "Panels shown one at a time."],
        ["combobox", "Combobox and command", "Search a list and pick from it."],
        [
          "segmented-control",
          "Segmented control",
          "Segmented controls and toggle buttons.",
        ],
        ["slider", "Slider and progress", "Ranges to set and ranges to read."],
        [
          "avatar",
          "Avatar and hover card",
          "People, the card that opens on hover, and collapsible panels.",
        ],
        [
          "pagination",
          "Pagination and drawer",
          "Page links and a sheet that slides in.",
        ],
        [
          "native",
          "Native controls",
          "Select, choices, menu and dialog on plain HTML, for pages with no script.",
        ],
      ]),
    ],
  },
  {
    title: "Blocks",
    pages: [
      {
        title: "Overview",
        href: "/blocks/",
        description:
          "Whole sections of a page: a dashboard, a settings page, a hero, a pricing table. Each takes data and slots.",
        source: "blocks/index",
      },
      ...generated("blocks", [
        [
          "dashboard",
          "Dashboard",
          "A page header, a strip of figures and the page's content.",
        ],
        [
          "settings",
          "Settings page",
          "Settings as form cards, each with its own save.",
        ],
        [
          "list-detail",
          "List and detail",
          "A list beside the item it selects, one pane at a time when narrow.",
        ],
        [
          "landing",
          "Landing page",
          "Hero, logos, features, pricing and questions.",
        ],
      ]),
    ],
  },
  {
    title: "Scroll",
    pages: [
      {
        title: "Overview",
        href: "/scroll/",
        description:
          "Scrollbars, a scroll area, a carousel, sticky blocks and a progress bar.",
        source: "scroll/index",
      },
      ...generated("scroll", [
        [
          "scrollbars",
          "Scrollbars",
          "Thin, hidden or native scrollbars in the theme's colours.",
        ],
        [
          "scroll-area",
          "Scroll area",
          "A bounded region with its own scrollbar that fades its edges while more content waits.",
        ],
        [
          "carousel",
          "Carousel",
          "Slides that page with arrows, dots, swipes and keys.",
        ],
        [
          "sticky",
          "Sticky",
          "A header that pins while its section scrolls and shows a shadow once stuck.",
        ],
        [
          "progress",
          "Scroll progress",
          "A bar that fills as the page or a container scrolls.",
        ],
      ]),
    ],
  },
  {
    title: "Motion",
    pages: [
      {
        title: "Overview",
        href: "/motion/",
        description:
          "CSS motion keyed on attributes, and canvas effects with live controls. Nothing moves under reduced motion.",
        source: "motion/index",
      },
      ...generated("motion", [
        [
          "enter-exit",
          "Enter and exit",
          "Popovers, dialogs and hidden content that animate in and out.",
        ],
        ["stagger", "Stagger", "A list whose items enter one after another."],
        [
          "reveal",
          "Scroll reveal",
          "Content that moves in as it scrolls into view.",
        ],
        [
          "view-transitions",
          "View transitions",
          "DOM changes and page navigations that animate between states.",
        ],
        ["ascii", "ASCII", "A video or an image redrawn in glyphs."],
        [
          "dither",
          "Dither",
          "A picture drawn in a few tones through a Bayer matrix or noise.",
        ],
        [
          "fluid",
          "Fluid background",
          "A twisted four-colour gradient with a ripple under the caret.",
        ],
        [
          "shot",
          "Cinematic shot",
          "Live markup filmed in 3D through a shallow depth of field.",
        ],
      ]),
      {
        title: "Frameworks",
        href: "/frameworks/",
        source: "frameworks",
        description: "The effects as React, Solid, Svelte and Vue components.",
      },
    ],
  },
  {
    title: "Motifs",
    pages: [
      {
        title: "Overview",
        href: "/motifs/",
        description:
          "Signature pieces a project repeats: a word rotator, polaroid photos and a spreadsheet grid.",
        source: "motifs/index",
      },
      ...generated("motifs", [
        [
          "word-rotator",
          "Word rotator",
          "One word in a line that cycles through a list in place.",
        ],
        [
          "polaroids",
          "Polaroids",
          "Photos on paper in a fanned pile that a pointer drags apart.",
        ],
      ]),
    ],
  },
];

export const ENTRIES: Entry[] = NAV.flatMap((group) =>
  group.pages.map((page) => ({ ...page, group })),
);

// An overview takes its group's name as its heading.
export const heading = (e: Entry) =>
  e.heading ?? (e.source.endsWith("/index") ? e.group.title : e.title);
