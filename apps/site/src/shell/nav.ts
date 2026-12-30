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
        description: "Solid, React, Vue and Svelte, and how each one is used.",
      },
      {
        title: "Languages",
        href: "/languages/",
        source: "languages",
        description:
          "Set the words the parts say on their own, once for the whole app.",
      },
      {
        title: "Adopt",
        heading: "Adopt the kit",
        href: "/adopt/",
        source: "adopt",
        description:
          "Rename a project's tokens to the kit's and prove its pages look the same.",
      },
      {
        title: "Check a page",
        href: "/check/",
        source: "check",
        description:
          "Find what is broken on a built page, on a phone and a desk.",
      },
      {
        title: "Demos",
        href: "/demos/",
        source: "demos",
        description:
          "Whole sites and apps built on the kit, each with its own brand.",
      },
    ],
  },
  {
    title: "Foundations",
    pages: [
      overview(
        "foundations",
        "The tokens, base styles, scrollbars and CSS motion every page gets, by layer.",
      ),
      ...generated("foundations", [
        [
          "colour",
          "Colour",
          "The ground and accent hues, the scales, the roles and focus.",
        ],
        [
          "typography",
          "Typography",
          "The faces, the type scale per context and the type roles.",
        ],
        [
          "space",
          "Space and radius",
          "The spacing grid, page widths, control heights, radii and stacking.",
        ],
        [
          "surfaces",
          "Surfaces",
          "Shadows, the materials of each surface, the ledge, selection and the shell.",
        ],
        [
          "motion",
          "Motion",
          "Easing and duration, enter and exit, stagger and view transitions.",
        ],
        [
          "scrollbars",
          "Scrollbars",
          "Thin, hidden or native scrollbars in the theme's colours.",
        ],
      ]),
    ],
  },
  {
    title: "Theming",
    pages: generated("theming", [
      [
        "themes",
        "Themes",
        "The named themes, a project's own theme and the two contexts.",
      ],
      [
        "brand",
        "Brand",
        "A project's brand as one token sheet, drawn as a style guide.",
      ],
    ]),
  },
  {
    title: "Components",
    pages: [
      overview(
        "components",
        "Every styled part of a page. Display parts are markup keyed on data-slot; interactive parts are @ui-sdk behaviour the theme paints.",
      ),
      ...generated("components", [
        [
          "accordion",
          "Accordion",
          "Sections that open one at a time or together.",
        ],
        [
          "audio",
          "Audio",
          "A recording with chapters and a transcript that seek it.",
        ],
        ["avatar", "Avatar", "A person's picture, or their initials."],
        ["badge", "Badge", "A short label in a pill, in any tone."],
        ["bar-list", "Bar list", "Rows ranked by value behind bars."],
        [
          "bar-picker",
          "Bar picker",
          "Bars with their value on top, to pick one of.",
        ],
        ["board", "Board", "Cards in columns, moved by drag or keyboard."],
        ["breadcrumbs", "Breadcrumbs", "The trail to the current page."],
        [
          "bubble-select",
          "Bubble select",
          "A button that shows a choice and opens a bubble with the others.",
        ],
        ["button", "Button", "Actions in four variants and three sizes."],
        ["calendar", "Calendar", "A month in view, to pick a day or a range."],
        [
          "canvas",
          "Canvas",
          "A whiteboard of shapes, lines, pen strokes and text.",
        ],
        ["card", "Card", "A raised box with a header, content and footer."],
        [
          "card-fan",
          "Card fan",
          "A deck of photos or cards that opens into a row and lifts the one you point at.",
        ],
        [
          "card-stack",
          "Card stack",
          "A pile of cards to throw off one by one.",
        ],
        [
          "carousel",
          "Carousel",
          "Slides that page with arrows, dots, swipes and keys.",
        ],
        [
          "chart",
          "Line and bar chart",
          "Values over time or by category, with a readout on hover and keys.",
        ],
        [
          "chat",
          "Chat",
          "A conversation with an agent: messages, reasoning and tool calls.",
        ],
        ["checkbox", "Checkbox", "A choice to turn on or off in a form."],
        ["chip-picker", "Chip picker", "Chips or tiles, to pick one of."],
        ["code-block", "Code block", "Code to read or copy, in a mono box."],
        ["collapsible", "Collapsible", "One panel shown and hidden in place."],
        ["color-field", "Color field", "A color typed or picked from a panel."],
        ["combobox", "Combobox", "Search a list and keep one value."],
        ["command", "Command", "Run an action from a filtered list."],
        [
          "composer",
          "Composer",
          "A message field that grows and sends on Enter.",
        ],
        [
          "confirm-button",
          "Confirm button",
          "A button that opens into a choice and its confirm button.",
        ],
        [
          "contents",
          "Contents",
          "Links to a page's sections that mark the one in view.",
        ],
        [
          "description-list",
          "Description list",
          "Label and value pairs, one per row.",
        ],
        [
          "point-list",
          "Point list",
          "Short titled points in columns, cards or numbered rows.",
        ],
        [
          "data-table",
          "Data table",
          "A table that sorts, searches, pages and selects rows.",
        ],
        [
          "date-field",
          "Date field",
          "A date or a range, typed or picked from a calendar.",
        ],
        ["dialog", "Dialog", "A window over the page that holds focus."],
        ["divider", "Divider", "A rule, with or without a word."],
        [
          "done-button",
          "Done button",
          "A button that marks something as done and lets go of a way to undo it.",
        ],
        ["drawer", "Drawer", "A sheet that slides in from the edge."],
        [
          "empty",
          "Empty state",
          "What a list shows before it has anything, with the next step.",
        ],
        [
          "expand",
          "Expand",
          "A card or photo that opens into a full view, and goes back into place.",
        ],
        [
          "field",
          "Field",
          "A labelled input or textarea with its help text and error.",
        ],
        ["file-drop", "File drop", "Files dropped on a zone or picked."],
        ["flow", "Flow", "An editable canvas of nodes and connections."],
        ["hover-card", "Hover card", "A preview that opens on hover or focus."],
        [
          "hover-preview",
          "Hover preview",
          "Items with one picture card that glides to the one under the pointer.",
        ],
        ["icon", "Icon", "A stroke icon at the size and colour of its text."],
        ["ink", "Ink", "A sheet to write on by hand, with a pen or a finger."],
        ["kbd", "Kbd", "The keys to press, in keycaps."],
        [
          "lanes",
          "Lanes",
          "Rooms, people or machines against the clock, with what is free.",
        ],
        [
          "level-picker",
          "Level picker",
          "Numbered levels, ticked up to the one that was reached.",
        ],
        ["list", "List", "Rows of text with a badge, value or action."],
        [
          "listen-button",
          "Listen button",
          "A microphone with a ring that moves while it listens.",
        ],
        ["map", "Map", "Pins, lines and areas on a street map."],
        [
          "match-list",
          "Match list",
          "A list that lines up on the letters you type.",
        ],
        ["menu", "Menu", "A list of commands anchored to a button."],
        ["meter", "Meter", "A value within a known range."],
        [
          "meter-card",
          "Meter card",
          "A card that fills up to its value while the number counts.",
        ],
        [
          "morph",
          "Morph",
          "A box that turns into its next view, whatever its size.",
        ],
        [
          "native",
          "Native controls",
          "Select, choices, menu and dialog on plain HTML, for pages with no script.",
        ],
        [
          "navigation-menu",
          "Navigation menu",
          "A site's main links, grouped into panels that open from triggers.",
        ],
        ["note", "Note", "A callout with an optional title, in any tone."],
        ["notebook", "Notebook", "An open book whose pages turn."],
        [
          "number-field",
          "Number field",
          "A number with steppers, limits and a format.",
        ],
        [
          "orbit-picker",
          "Orbit picker",
          "Choices that circle the chosen one and trade places with it.",
        ],
        ["otp-field", "OTP field", "A one-time code, one slot per character."],
        [
          "password-field",
          "Password field",
          "A password with a button that shows it.",
        ],
        [
          "pagination",
          "Pagination",
          "Page buttons or links with an ellipsis for long runs.",
        ],
        [
          "phone",
          "Phone",
          "A phone drawn in CSS, around an app or a picture of one.",
        ],
        ["popover", "Popover", "A panel anchored to its trigger."],
        [
          "product-art",
          "Product art",
          "Feature tiles with pictures made from the product's own parts.",
        ],
        ["progress", "Progress", "How far a task has run."],
        [
          "progress-button",
          "Progress button",
          "A button that becomes the progress bar of what it started, then a tick.",
        ],
        [
          "radial-menu",
          "Radial menu",
          "A round button that opens a ring of coloured icons.",
        ],
        ["radio-group", "Radio group", "One of a few options, all in view."],
        [
          "reactions",
          "Reactions",
          "Emoji chips with counts and a picker to add one.",
        ],
        [
          "reply-bar",
          "Reply bar",
          "Tools whose first one opens them into a field to send from.",
        ],
        [
          "run-card",
          "Run card",
          "Agents at work, and a live timeline of the steps they hand over.",
        ],
        [
          "screens",
          "Screens",
          "The screens of an app, each sliding in the way its menu goes.",
        ],
        [
          "scroll-area",
          "Scroll area",
          "A bounded region with its own scrollbar that fades its edges while more content waits.",
        ],
        [
          "resizable",
          "Resizable",
          "Panels with a handle to drag between them.",
        ],
        ["search", "Search", "A site search that opens on / or Ctrl K."],
        [
          "secret-field",
          "Secret field",
          "A number that shows itself for a few seconds, to read or copy.",
        ],
        [
          "segmented-control",
          "Segmented control",
          "One of a few options with a sliding indicator.",
        ],
        ["select", "Select", "Pick one value from a list."],
        [
          "send-button",
          "Send button",
          "A button that waits before it sends, to be taken back.",
        ],
        ["skeleton", "Skeleton", "Placeholder lines while content loads."],
        ["slider", "Slider", "Set a value by pointer or arrow keys."],
        ["snippet", "Snippet", "A command to copy."],
        ["sparkline", "Sparkline", "A word-sized chart with no axes."],
        ["spinner", "Spinner", "Work in progress, announced."],
        [
          "split-actions",
          "Split actions",
          "Two buttons that each part into two choices and a way back.",
        ],
        ["stat", "Stat", "A label, a value and how it moved."],
        ["status", "Status", "A coloured dot before a label."],
        [
          "step-nav",
          "Step nav",
          "A start button that parts into back, dots and next.",
        ],
        ["stepper", "Stepper", "A task done one step at a time."],
        ["switch", "Switch", "A setting that turns on or off at once."],
        ["table", "Table", "Rows of data that scroll sideways on their own."],
        [
          "tab-bar",
          "Tab bar",
          "The menu at the foot of an app, whose open place tells its name.",
        ],
        ["tabs", "Tabs", "Panels shown one at a time."],
        [
          "theme-select",
          "Theme select",
          "The reader's theme, colour scheme and size context.",
        ],
        [
          "tick-slider",
          "Tick slider",
          "A ruler to drag or throw under a needle that shows the value.",
        ],
        ["time-field", "Time field", "A time typed by hour and minute."],
        ["timeline", "Timeline", "Events in order."],
        [
          "title-bar",
          "Title bar",
          "A bar with a title whose last button parts into actions.",
        ],
        ["toast", "Toast", "A short message in the corner of the window."],
        ["toggle", "Toggle", "Buttons that stay pressed."],
        ["tooltip", "Tooltip", "A hint on hover or focus."],
        ["tracker", "Tracker", "A row of periods coloured by state."],
        [
          "video",
          "Video",
          "A muted loop that plays on screen, and a player that loads on click.",
        ],
        [
          "video-player",
          "Video player",
          "A spoken video with captions and controls that never cover it.",
        ],
        [
          "voice-recorder",
          "Voice recorder",
          "A button that records a voice note, plays it back and sends it.",
        ],
        ["tree", "Tree", "Nested items that open and close."],
        [
          "wall-calendar",
          "Wall calendar",
          "A month with marked days, whose page turns over its rings.",
        ],
        ["waterfall", "Waterfall", "Spans on a shared time axis."],
        [
          "wheel",
          "Wheel",
          "Icons or photos that turn until the chosen one is in the middle.",
        ],
        ["world-clock", "World clock", "The time in one or more places."],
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
        [
          "entry",
          "Entry",
          "A dated post beside its date, for a changelog or blog, and its RSS feed.",
        ],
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
          "section",
          "Section",
          "The parts a marketing section is built from: copy, heading, lead, actions, media and a pair.",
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
    title: "3D models",
    pages: [
      overview(
        "space",
        "Shapes, finishes, moving parts and GLB export, with models to edit on the page.",
      ),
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
        [
          "scrub",
          "Scroll scrub",
          "A value from 0 to 1 that follows an element through its scroller.",
        ],
        ["ascii", "ASCII", "A video or an image redrawn in glyphs."],
        [
          "glyphs",
          "Glyph fields",
          "Dunes, fire, clouds and other moving fields drawn in glyphs.",
        ],
        [
          "dither",
          "Dither",
          "A picture drawn in a few tones through a Bayer matrix or noise.",
        ],
        [
          "engraving",
          "Engraving",
          "A turning solid drawn in stacked contour lines.",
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
        [
          "marquee",
          "Marquee",
          "A row of items that slides in a loop, in CSS alone.",
        ],
        [
          "number-ticker",
          "Number ticker",
          "A number that counts up to its value once it is on screen.",
        ],
        [
          "number-roll",
          "Number roll",
          "Digits that roll like an odometer when the value changes.",
        ],
        [
          "keyframes",
          "Keyframes",
          "A move with several moments, each with a preset for how it eases.",
        ],
        [
          "swap",
          "Swap",
          "One item traded for another in place, as an icon that turns solid.",
        ],
        [
          "burst",
          "Burst and shake",
          "Particles for a success and a shake for a no, started from a script.",
        ],
        [
          "flight",
          "Flight",
          "A copy of what was picked, flown to the place it goes to.",
        ],
        [
          "success-check",
          "Success check",
          "A check in a ring that draws itself when a save goes through.",
        ],
        [
          "shimmer",
          "Shimmer",
          "Light that sweeps across text while its work still runs.",
        ],
        [
          "stream-text",
          "Stream text",
          "An answer that fades in piece by piece as it arrives.",
        ],
        [
          "scramble-text",
          "Scramble text",
          "A caption that resolves out of random glyphs when it changes.",
        ],
        [
          "film",
          "Film",
          "A scripted scene of the product at work that plays while on screen.",
        ],
        [
          "motion-list",
          "Motion list",
          "A list whose items enter, leave and slide to new places.",
        ],
        [
          "word-reveal",
          "Word reveal",
          "A line whose words move in turn as it scrolls into view.",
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
