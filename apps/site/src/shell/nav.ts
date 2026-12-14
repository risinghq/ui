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

const overview = (base: string, description: string): Page => ({
  title: "Overview",
  href: `/${base}/`,
  description,
  source: `${base}/index`,
});

export const NAV: Group[] = [
  {
    title: "Start",
    pages: [
      {
        title: "Introduction",
        heading: "risinghq/ui",
        href: "/",
        source: "index",
        description:
          "The shared look of every risinghq site: foundations, components, patterns and effects.",
      },
      {
        title: "Installation",
        href: "/installation/",
        source: "installation",
        description: "Add the package and import the theme.",
      },
      {
        title: "Frameworks",
        href: "/frameworks/",
        source: "frameworks",
        description: "The effects as Solid and React components.",
      },
      {
        title: "Adopt",
        heading: "Adopt the kit",
        href: "/adopt/",
        source: "adopt",
        description:
          "Rename a project's tokens to the kit's and prove its pages look the same.",
      },
    ],
  },
  {
    title: "Foundations",
    pages: [
      overview(
        "foundations",
        "The tokens, base styles, scrollbars and CSS motion every page gets.",
      ),
      ...generated("foundations", [
        [
          "theme",
          "Theme",
          "The tokens, the named themes and the two contexts.",
        ],
        [
          "brand",
          "Brand",
          "A project's brand as one token sheet, drawn as a style guide.",
        ],
        [
          "scrollbars",
          "Scrollbars",
          "Thin, hidden or native scrollbars in the theme's colours.",
        ],
        [
          "enter-exit",
          "Enter and exit",
          "Popovers, dialogs and hidden content that animate in and out.",
        ],
        ["stagger", "Stagger", "A list whose items enter one after another."],
        [
          "view-transitions",
          "View transitions",
          "DOM changes and page navigations that animate between states.",
        ],
      ]),
    ],
  },
  {
    title: "Components",
    pages: [
      overview(
        "components",
        "Every styled part of a page. Display parts are markup keyed on data-slot; interactive parts are @ui-sdk behaviour the theme paints.",
      ),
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
        ["combobox", "Combobox and command", "Search a list and pick from it."],
        [
          "segmented-control",
          "Segmented control",
          "Segmented controls and toggle buttons.",
        ],
        ["slider", "Slider and progress", "Ranges to set and ranges to read."],
        ["overlays", "Overlays", "Dialogs, popovers, tooltips and toasts."],
        ["tabs", "Tabs and accordion", "Panels shown one at a time."],
        [
          "pagination",
          "Pagination and drawer",
          "Page links and a sheet that slides in.",
        ],
        [
          "avatar",
          "Avatar and hover card",
          "People, the card that opens on hover, and collapsible panels.",
        ],
        [
          "native",
          "Native controls",
          "Select, choices, menu and dialog on plain HTML, for pages with no script.",
        ],
        ["badge", "Badge", "A short label in a pill, in any tone."],
        ["status", "Status", "A coloured dot before a label."],
        ["card", "Card", "A raised box with a header, content and footer."],
        ["stat", "Stat", "A label, a value and how it moved."],
        [
          "chart",
          "Line and bar chart",
          "Values over time or by category, with a readout on hover and keys.",
        ],
        [
          "sparkline",
          "Sparkline, bar list and tracker",
          "A word-sized chart, ranked rows and a row of states.",
        ],
        ["table", "Table", "Rows of data that scroll sideways on their own."],
        ["list", "List", "Rows of text with a badge, value or action."],
        [
          "description-list",
          "Description list",
          "Label and value pairs, one per row.",
        ],
        ["meter", "Meter", "A native meter that warns as it fills."],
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
        ["note", "Note", "A callout with an optional title, in any tone."],
        [
          "snippet",
          "Snippet and kbd",
          "A command to copy and the keys to press.",
        ],
        ["breadcrumbs", "Breadcrumbs", "The trail to the current page."],
        ["divider", "Divider", "A rule, with or without a word."],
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
      ]),
    ],
  },
  {
    title: "Patterns",
    pages: [
      overview(
        "patterns",
        "Components composed into layouts, shells and whole sections. Layout classes hold no colour; blocks take data and slots.",
      ),
      ...generated("patterns", [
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
          "sticky",
          "Sticky",
          "A header that pins while its section scrolls and shows a shadow once stuck.",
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
    title: "Effects",
    pages: [
      overview(
        "effects",
        "Scroll motion, canvas effects with live controls, and signature motifs. Each draws one still frame under reduced motion.",
      ),
      ...generated("effects", [
        [
          "reveal",
          "Scroll reveal",
          "Content that moves in as it scrolls into view.",
        ],
        [
          "progress",
          "Scroll progress",
          "A bar that fills as the page or a container scrolls.",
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
