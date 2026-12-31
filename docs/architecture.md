# Architecture

The repository root is one package, `@risinghq/ui`, published to npm. Projects
install it with `bun add @risinghq/ui`. Its [`package.json`](../package.json)
maps each import path to source:

| Path                                                            | Import path                                                                                                     | Holds                                                                                                       |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [`packages/ui`](../packages/ui)                                 | `@risinghq/ui`, `/gl`, `/fluid`, `/ascii`, `/dither`, `/engraving`, `/shot`, `/walkthrough`, `/chart`, `/cycle` | The scene runtime, the shared WebGL2 context, the scenes, the walkthrough behaviour and the chart geometry. |
| [`packages/solid`](../packages/solid), `react`, `vue`, `svelte` | `@risinghq/ui/solid`, `/solid/<file>` and the same for React, Vue and Svelte                                    | One adapter per framework, with a component per scene.                                                      |
| [`packages/vapor`](../packages/vapor)                           | `@risinghq/ui/vapor/button`, `/field`, `/dialog`                                                                | The button, the field parts and the dialog for apps on Vue Vapor, which needs Vue 3.6.                      |
| [`packages/theme`](../packages/theme)                           | `@risinghq/ui/theme.css`, `/theme/<file>`                                                                       | The design tokens, base element styles, component styles, Tailwind map.                                     |

The package exports TypeScript and CSS source; the consumer's build compiles it.
The `./build` and `./vite` entries are the exception: they run in Node from the
consumer's `node_modules`, where Node strips no types, so
[`tsdown.config.ts`](../tsdown.config.ts) compiles them to `packages/build/dist`
when the package is packed. What a consumer chooses (the frameworks, the
`@ui-sdk` packages, the font packages, lightningcss and Tailwind) is an optional
peer, so it installs only what its imports use; the root's dev dependencies hold
them all for the site and the tests. The one plain dependency is the source map
codec of the `./vite` plugin. Source inside `packages/` imports its siblings by
the package name, such as `@risinghq/ui/fluid`, which resolves to the root
through the `exports` map.

The root's one workspace is `apps/*`:

| Path                                          | Holds                                                                                                          |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [`apps/site`](../apps/site)                   | The ui.rising.sh site. It depends on `@risinghq/ui` through `workspace:*`.                                     |
| [`apps/demo`](../apps/demo)                   | A made-up company's site under its own brand. It builds into the site's `dist/demo`, so the site builds first. |
| [`scripts`](../scripts)                       | The size check.                                                                                                |
| [`skills/risinghq-ui`](../skills/risinghq-ui) | The agent skill for installing and using the package.                                                          |

## Theme

[`packages/theme`](../packages/theme) is CSS only.
[`index.css`](../packages/theme/src/index.css) holds what every page needs: the
tokens, the base element styles, the colour scheme and the hidden-text rule.
Everything else is a sheet a page asks for. A component imports the sheets that
paint it, so an app ships the CSS of the parts it renders; the shells, the
layouts, the named themes and the motion attributes are classes and attributes
in a site's own markup, so the site imports their sheets itself. Every rule sits
in a layer, so a site's unlayered CSS always wins. A site imports `fonts.css`
beside the theme for Geist, or loads its own fonts and sets `--font-body`,
`--font-display` and `--font-mono`:

| File                                                               | Layer                                | Holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`fonts.css`](../packages/theme/src/fonts.css)                     | none                                 | The Geist and Geist Mono variable fonts from fontsource, and a `<Family> Fallback` face for each: a local system font scaled to the web font's metrics, so text keeps its size when the web font arrives.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| [`theme-fonts.css`](../packages/theme/src/theme-fonts.css)         | none                                 | The faces the named themes use: Inter, Source Serif 4, Instrument Sans, IBM Plex Sans, Bricolage Grotesque and IBM Plex Mono, each with a metric-matched fallback face.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| [`themes.css`](../packages/theme/src/themes.css)                   | `rising-brand`                       | Imports the named themes `console`, `ledger`, `stage` and `arcade` from `brands/`, one file each that a project may import alone. Each sets hue, tint, fonts, weights, `--radius-scale`, control shape and a few roles on `[data-theme]` and on a `[data-context]` inside it. It also makes `data-scheme` on any element flip the colour scheme of its subtree.                                                                                                                                                                                                                                                             |
| [`tokens.css`](../packages/theme/src/tokens.css)                   | `rising-tokens`                      | Fonts, type scale, `--space-*`, page widths, radius, motion, neutral and accent 1 to 12 scales, the colour roles, `--shadow-1` to `-3`, `--header-height` and the stacking order `--z-sticky`, `--z-header`, `--z-drawer`, `--z-overlay`, `--z-tooltip` and `--z-toast`.                                                                                                                                                                                                                                                                                                                                                    |
| [`base.css`](../packages/theme/src/base.css)                       | `rising-base`                        | A reset with zero margins, body and heading type, mono for code, focus rings and selection. A list with a class loses its bullets and indent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| [`visually-hidden.css`](../packages/theme/src/visually-hidden.css) | `rising-base`                        | Hides text from sight and leaves it to assistive tech: the `.ui-visually-hidden` class and the `visually-hidden` slot. The theme imports it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| [`layout.css`](../packages/theme/src/layout.css)                   | `rising-layout`                      | The `.ui-site` shell with `.ui-site-header` and `.ui-site-footer`, `.ui-page` (`data-width` `narrow` or `wide`), `.ui-section`, `.ui-stack`, `.ui-cluster`, `.ui-auto-grid`, `data-nest` for corners that follow the box around them, the primitives `.ui-columns`, `.ui-split`, `.ui-bento`, `.ui-card-grid`, `.ui-page-header`, `.ui-section-header`, `.ui-toolbar` and `.ui-fade-edges`, `.ui-lead`, and `.ui-prose` for article typography.                                                                                                                                                                             |
| [`form.css`](../packages/theme/src/form.css)                       | `rising-layout`, `rising-components` | The form layouts `.ui-form`, `.ui-form-row` and `.ui-form-actions`. A site with forms of its own imports it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| [`shell.css`](../packages/theme/src/shell.css)                     | `rising-layout`                      | The application shell: `.ui-app-header` with `.ui-app-logo` and `.ui-app-actions`, and `.ui-app` holding `.ui-app-sidebar`, `.ui-app-main` with an optional `.ui-app-topbar`, and an optional `.ui-app-panel` behind a resize `.ui-app-panel-handle`. By default the page scrolls below the header; `data-frame="viewport"` fills the window and scrolls each column on its own. From 48rem `data-nav-collapsed` on `<html>` shrinks the sidebar to a rail of icons; below it the sidebar is a sheet, open while `<html>` has `data-nav-open`. `--panel-width` sizes the panel, which overlays the main column under 64rem. |
| [`shell.ts`](../packages/theme/src/shell.ts)                       | none                                 | The `./shell` export. `startShell()` wires the menu button, makes the page behind an open menu `inert`, and wires the collapse button and the panel handle with listeners on `document`, saves the collapse and panel width to `localStorage` and the sidebar scroll to `sessionStorage`, and returns a function that unwires it. Calls are counted, so each component may call it. `shellPrePaint` is the inline `<head>` script that restores the saved state before the first paint; `sidebarPrePaint`, part of it, restores only the sidebar scroll and then brings the `aria-current` link into view.                  |
| [`motion.css`](../packages/theme/src/motion.css)                   | `rising-base`                        | Motion keyed on attributes. `data-enter` animates an element in when it renders or opens and out when it closes, through `@starting-style` and `transition-behavior: allow-discrete`; `data-stagger` does the same for each child, delayed by `--stagger` times its place; `data-reveal` runs on a `view()` timeline as the element scrolls in. The value is empty for a fade or holds `rise`, `scale` and `blur`. Nothing moves under `prefers-reduced-motion: reduce` or `data-motion="off"`.                                                                                                                             |
| [`scroll.css`](../packages/theme/src/scroll.css)                   | `rising-base`, `rising-components`   | Scrolling keyed on attributes. `--scrollbar-thumb` and `--scrollbar-track` colour every scrollbar, and `data-scrollbar` (`thin`, `none` or `auto`) sets its width. `data-sticky` pins a block past `--sticky-top` and, through a `scroll-state(stuck: top)` query, shadows it while stuck. `data-slot="scroll-progress"` scales on a `scroll(root)` timeline, or `scroll(nearest)` with `data-scroll="nearest"`, and stays hidden where scroll timelines are missing.                                                                                                                                                       |
| [`elements.css`](../packages/theme/src/elements.css)               | `rising-components`                  | Display elements keyed on `data-slot`: `badge` and `status`, `card` with its header, title, description, content and footer, `stat`, `table-container` and `table`, `empty`, `skeleton`, `spinner`, `kbd`, `snippet`, `note`, `breadcrumbs` and `description-list`. `data-tone` (`accent`, `success`, `warning` or `danger`) colours a badge, status, note or stat delta. A `stat-chart` block holds a small chart under a stat.                                                                                                                                                                                            |
| [`charts.css`](../packages/theme/src/charts.css)                   | `rising-components`                  | Charts and data displays keyed on `data-slot`: `chart` with its header, legend, axes, plot, rules, lines, areas, bars, guides, end labels and hover readout, `sparkline`, `bar-list` and `tracker`. Positions are fractions in custom properties (`--at`, `--x`, `--w`, `--y0`, `--y1`, `--share`), so the server renders the final layout. The palette is `--chart-1` (the accent) to `--chart-6`, turned from the accent's hue, with `--chart-context` for greyed series.                                                                                                                                                 |
| [`overlay.css`](../packages/theme/src/overlay.css)                 | `rising-components`                  | How a `<dialog>` and an anchored `popover` open, close and sit beside their trigger. The Vue overlays import it beside the sheet that paints each one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| [`blocks.css`](../packages/theme/src/blocks.css)                   | `rising-components`                  | Whole page sections. Keyed on `data-slot`, so a block never takes a class a site uses. App blocks fill a main column: `dashboard` with a `stat-row`, `settings` with a sticky `settings-nav` and section cards, and `list-detail`, which shows one pane at a time under a 40rem container. Site blocks carry their own `.ui-page`: `hero`, `logo-row`, `features`, `pricing` with `plan` cards or columns, `comparison` and `faq`.                                                                                                                                                                                          |
| [`prefs.ts`](../packages/theme/src/prefs.ts)                       | none                                 | The `./prefs` export. `THEMES` and `CONTEXTS`, and a getter and setter each for the theme, the colour scheme and the size context, which write `data-theme`, `data-scheme` and `data-context` on `<html>` and save to `localStorage`. `prefsPrePaint({ theme, context })` is the inline `<head>` script that restores them, from `?theme=` and `?context=` first, before the first paint. `pauseMotion` sets and saves `data-motion="off"`. `setScheme` and `toggleScheme` change every colour in one frame: they set `data-scheme-switch` meanwhile, and `scheme.css` holds transitions still.                             |
| [`docs.css`](../packages/theme/src/docs.css)                       | `rising-components`                  | The documentation parts of `solid/docs`: the search trigger and palette, the look selects, the page with its contents column, `.ui-doc` article type and the pager. Only a documentation site imports it.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| [`docs.ts`](../packages/theme/src/docs.ts)                         | none                                 | The `./docs` export. `fitExamples()` lays each framed page example out at 1280px, or at the column width below 640px, and scales it to the column at its full content height. A ResizeObserver refits it when the column or the page resizes. `DocsHeader` calls it.                                                                                                                                                                                                                                                                                                                                                        |

Every colour is `light-dark(oklch(...))` on `--hue`, or `--accent-hue` for the
accent, so a site retints the whole palette with one variable and switches with
`color-scheme`. Components read the roles (`--surface`, `--fg`, `--fg-muted`,
`--border`, `--accent`, `--on-accent`, `--focus`), never a scale step.

The size tokens (type scale, leading, page widths and margin, section gap,
`--radius-md` and `-lg`, control heights) sit in a second rule on
`:root, [data-context="site"]`, and `[data-context="app"]` redeclares each of
them after it. Colours and roles sit on `:root, [data-theme]`, and the radius
derivations on `:root, [data-theme], [data-context]`, so a theme element
recomputes them from its own `--hue`, `--accent-hue`, `--tint` and
`--radius-scale`. A context sets `--radius-base` and never resets those inputs.
`--radius-control` and `--radius-control-sm` shape buttons and fields; a pill
theme sets both to `--radius-full`. A context declares final values, not values
derived from another token, because a custom property resolves its `var()` where
it is declared and inherits the result. `base.css` sets `font-size` and
`line-height` again on a context element below `<html>`, since `body` resolved
its own from the tokens above it.

A brand lives in the `rising-brand` layer, which comes after `rising-tokens`.
The derivation rule on `[data-context]` sits in `rising-tokens`, so it cannot
undo a brand's value on a nested context, and a brand's own rule matches
`[data-theme="x"] [data-context]` too. A theme nested in another theme, with a
context inside, takes the later brand in source order, not the nearer one. The
reduced-motion durations sit in `rising-base`, after the brands, so a brand's
durations stop as well.

[`tailwind.css`](../packages/theme/src/tailwind.css) imports Tailwind and the
files of the theme and maps the tokens into `@theme inline`. The mapping writes
`--font-sans: var(--font-sans)` into Tailwind's `theme` layer, and
`rising-tokens` comes after it and wins.

Every sheet opens with the order of all layers:
`theme, ui-sdk, rising-tokens, rising-brand, base, rising-base, rising-sdk, rising-layout, rising-components, components, utilities`.
A bundler puts the sheets of a page in an order nobody chose, and the first
sheet to name a layer ranks it. With the same line in each sheet, any of them
may come first.

One sheet paints one part, in the `rising-components` layer, and is named after
it: [`button.css`](../packages/theme/src/button.css),
[`dialog.css`](../packages/theme/src/dialog.css),
[`tabs.css`](../packages/theme/src/tabs.css). It selects the part's `data-slot`
and its state as `data-*` attributes (`data-checked`, `data-open`,
`data-highlighted`), which every framework renders the same way, so one file
paints the part in all four. [`part.css`](../packages/theme/src/part.css) holds
what they share, such as the size of an icon. A component's module imports the
sheets its markup needs. A sheet never imports the sheet of another part, since
a bundler would copy it into every page that uses either.

[`components.css`](../packages/theme/src/components.css) lists every part sheet,
for a page that writes the kit's markup by hand.

[`scripts/part-sheets.ts`](../scripts/part-sheets.ts) fails `bun run lint` when
a component, or an app's own markup, renders a slot without a sheet that paints
it, and when a sheet does not open with the layer order.

The accordion, the carousel, the navigation menu and the video also have a bare
module each, such as
[`bare/accordion.tsx`](../packages/solid/src/bare/accordion.tsx), whose parts
have the behaviour and no look. A bare part keeps its `data-slot` and carries
`data-bare`. Every kit rule that could select it excludes it with
`:where(:not([data-bare]))`, which adds no specificity.

Variants and sizes are attributes on the part: `data-variant` `primary`, `ghost`
or `danger`, and `data-size` `sm` or `lg`. Control heights come from
`--control-sm`, `--control` and `--control-lg` in `tokens.css`, which are taller
on a touch screen. A site sets `--button-padding` and `--button-padding-sm` to
change a button's side padding. On a touch screen a small button is also pressed
in a band taller than it looks, and inputs use text of at least 16px so the
browser does not zoom into them.

The site imports `@risinghq/ui/theme.css` and its font files at the top of
[`src/shell/shell.css`](../apps/site/src/shell/shell.css).

### Build-time theme

[`packages/build/src/index.ts`](../packages/build/src/index.ts) is the `./build`
export, a lightningcss visitor. Its `StyleSheet` visitor reads the whole bundled
sheet once and plans which rules and custom properties live:

1. A selector with the pinned `data-theme` or `data-context` value becomes
   `:root`; one with another value, or one that excludes `<html>`, is dead. A
   class, type or `data-*` name the content files never name is dead. A script
   names a prefix it builds on, as in `` `pin-${kind}` ``, and an attribute it
   sets by `dataset` key. It may build a custom property from its start or its
   end, as in `` `--size-${name}` `` and `` `--${part}-hold` ``. A slot is
   stricter, since `label` or `switch` is a plain word in every bundle: it
   counts only as a value of `data-slot`. Once a script computes a slot, any
   whole string can name it. Of the arguments of `:not()`, `:is()` and `:has()`
   that match nothing, only one that sets the specificity stays.
2. A `:root` custom property that a later unconditional `:root` rule in the same
   layer sets again is dropped, and so is a layered one that an unconditional,
   unlayered `:root` rule sets.
3. A normal declaration in a layered rule is dropped when an unconditional,
   unlayered rule sets the same property on every element the rule matches: the
   same selector, or one compound the rule's last compound contains, such as
   `h1` over `.hero h1`. No declaration drops while any unlayered value is
   `revert-layer`.
4. Custom properties nothing reads are dropped until none is left, then unused
   `@keyframes`, `@property` and empty rules.

The `Rule`, `Selector` and `Declaration.custom` visitors then delete what the
plan dropped. They never return a kept node, because lightningcss's JS AST round
trip prints `5%` as `5.0%`. With `prune: false` the visitor only rewrites the
pinned selectors.

[`packages/build/src/pin.ts`](../packages/build/src/pin.ts) is the Vite plugin
that pins the theme in dev and build. Its `load` hook fails the build on a sheet
imported with `?url`, `?raw` or `?inline`: such a sheet reaches the page through
a script, outside the HTML Vite links, and its rules are never pruned. Dev
accepts them, since dev prunes nothing and Solid's dev styles import the app
sheet with `?inline`. Its `transform` hook runs after Vite compiles a sheet, and
folds any sheet that names `data-theme` or `data-context` with `prune: false`.
It keeps the last result per sheet across plugin instances, so Astro's
environments and repeated builds in one process compile each sheet once.
[`compile-mapped.ts`](../packages/build/src/compile-mapped.ts) compiles the
sheet for it with a source map, so the browser and other tools find the file and
line of each rule.

[`packages/build/src/prune.ts`](../packages/build/src/prune.ts) prunes the
sheets of one build against the words the build uses, plus the `var()` reads of
the other sheets, so a property one sheet sets and another reads stays. The
words of a page's markup are tag names, attribute names, attribute values other
than URLs and prose such as `alt` or `title`, and inline scripts and styles.
Text between tags does not count. A class with characters no word has, such as
`sm:hover:mt-2`, stays when the build uses each of its words.

Two exports add the words and decide when to prune. With `prefs: true` each puts
the script that restores the saved colour scheme in the `<head>` of every page:

- [`packages/build/src/vite.ts`](../packages/build/src/vite.ts) is `./vite`. It
  collects the words of every tree-shaken chunk in `renderChunk` and of each
  page in `transformIndexHtml`, and prunes the emitted `.css` files in
  `generateBundle`. The hash in a sheet's name ends with a digest of the rules
  the build keeps. It fails inside Astro.
- [`packages/build/src/astro.ts`](../packages/build/src/astro.ts) is `./astro`.
  Astro emits its sheets from the server build, before the client build names
  what an island adds. The integration waits for `astro:build:done`, reads the
  scripts and pages Astro wrote, and prunes the sheets in place, inlined ones
  included. It adds a digest of the kept rules to each hashed sheet's name and
  updates the pages that link it. A sheet from `public/` or an `is:inline` style
  stays as written. An inlined sheet also stays whole when the site sets a
  content security policy, which lists its hash.

[`packages/build/src/fold.ts`](../packages/build/src/fold.ts) then inlines each
constant token. A token folds when the sheet sets it once, in a `:root` rule
under nothing but `@layer`, to a value with no `var()`, and no script, markup or
other sheet names it. A value that would join the word next to its read, as
`var(--n)px` would, is inlined with a space before that word. The sheet is
minified again so lightningcss computes the `calc()` and colour the literal
makes. A token whose reads would grow the sheet stays a `var()`. Before folding,
`pruneSheets` warns for each text role in
[`packages/build/src/contrast.ts`](../packages/build/src/contrast.ts) that falls
below WCAG AA in a colour scheme the sheet allows.
[`packages/build/src/scan.ts`](../packages/build/src/scan.ts) holds the
minified-CSS scanner both use.

### Commands

The `ui` binary is [`packages/build/src/cli.ts`](../packages/build/src/cli.ts),
which hands its arguments to `main` in
[`packages/build/src/commands.ts`](../packages/build/src/commands.ts). `main`
returns the exit code, so tests call it directly.

[`packages/build/src/migrate.ts`](../packages/build/src/migrate.ts) collects
every source file under the given folders, then rewrites each line with one
regular expression over custom property names. Each name is looked up in the map
once, so renames never chain. It refuses a target that a file declares and the
map does not rename away.

[`packages/build/src/stale.ts`](../packages/build/src/stale.ts) reads the names
the kit has from its own shipped source, so there is no list to keep. A class
without the `ui-` prefix counts only when the project has no rule for it. A slot
counts as known when any quoted word in the kit matches it, since a part may
hand its slot on as a plain string.

[`packages/build/src/look.ts`](../packages/build/src/look.ts) opens a built page
on a phone and a desk and lists the defects a script can see. It shares
[`browser.ts`](../packages/build/src/browser.ts) with `ui diff`.

[`packages/build/src/diff.ts`](../packages/build/src/diff.ts) imports Playwright
on first use. It opens one browser context per viewport and colour scheme and
shoots each page on both servers. Byte-equal PNGs count as 0 px. Otherwise a
second page decodes both into an `OffscreenCanvas`, counts the pixels with any
channel different and draws the diff image.

## Scenes

A scene says what one frame of a canvas looks like. `mount` owns everything
around the drawing.

```ts
import { mount } from "@risinghq/ui";
import { fluid } from "@risinghq/ui/fluid";

const scene = mount(fluid, canvas, { phrase: "Hello" }, { maxWidth: 1200 });
scene.set({ wave: 0.2 });
scene.destroy();
```

[`packages/ui/src/scene.ts`](../packages/ui/src/scene.ts) defines `Scene` (name,
`defaults`, the `still` time and `setup`) and `mount`. `setup` returns a
`Drawer` whose `draw(frame, options)` gets the time, the frame delta, the
backing-store size and the pointer: its uv with y up, when it last moved and
whether it is over the canvas. `setup` gets a `redraw` callback for changes that
arrive outside a frame, such as a new video frame. It returns null when the
browser cannot run the scene, and the canvas gets
`data-scene-state="unsupported"`.

A colour option takes any CSS colour, theme variables and `light-dark()`
included. [`paint.ts`](../packages/ui/src/paint.ts) resolves it against the
scene's canvas, so the canvas's own `color-scheme` picks the light or dark
value, and caches the result. The cache clears and the scene redraws when an
attribute on `<html>` or `<body>` changes or the OS colour scheme flips. A theme
set on another ancestor needs a `set` call to show.

[`presence.ts`](../packages/ui/src/presence.ts) watches whether an element is on
screen and shown, and calls back when either changes. `mount` and `shoot` both
use it.

[`cycle.ts`](../packages/ui/src/cycle.ts) picks which of several things shows
now. Its clock is an interval, or a media element's time against a list of cues.
It sleeps until the next cue and stops off screen. It reports the index and the
caller paints it, and may hold it with `allowed`. The word rotator holds an
interval while motion is off; cues go on, since the reader started the media.
The word rotator and the fade carousel run on it.

[`marquee.ts`](../packages/ui/src/marquee.ts) measures a marquee on every
resize. It reports how many copies of the items cover the row, and the caller
renders them. Given a speed, it sets the time of one loop and keeps the row
where it is. It pauses the row off screen. `MeasuredMarquee` runs on it;
`Marquee` is CSS alone.

The overlays run on the browser's own `<dialog>` and popover, without @ui-sdk.
Each has a file of its own, so an app carries only those it uses.
[`modal.ts`](../packages/ui/src/modal.ts) runs a dialog or a drawer: the browser
traps the focus and closes on Escape, and the module adds the press outside, the
held page and a way for the owner to refuse.
[`popup.ts`](../packages/ui/src/popup.ts) runs a panel anchored to its trigger,
opened by a press or by rest, and [`menu.ts`](../packages/ui/src/menu.ts) adds
the arrow keys, typing to find an item and the pick.
[`toast.ts`](../packages/ui/src/toast.ts) holds the toasts and draws their
region, which moves into an open modal because a modal makes the rest of the
page inert. [`swipe.ts`](../packages/ui/src/swipe.ts) throws a drawer or a toast
over an edge, and [`announce.ts`](../packages/ui/src/announce.ts) says a line to
a screen reader. [`overlay.css`](../packages/theme/src/overlay.css) opens,
closes and places them, and the sheet of each part paints it. A panel placed by
CSS anchors carries `data-anchored`, since @ui-sdk sets `popover` on panels it
places by hand.

The form controls are native inputs that the part sheets draw, and the browser
validates them. [`field.ts`](../packages/ui/src/field.ts) ties a control to its
label, hint and error. [`held.ts`](../packages/ui/src/held.ts) keeps an input at
the value its owner holds, since the browser changes it first.
[`swap.ts`](../packages/ui/src/swap.ts) moves the old tab panel out while the
new one comes in. [`panel.ts`](../packages/ui/src/panel.ts) opens and closes an
accordion's or a collapsible's panel, which stays in the page for the browser's
search. [`roving.ts`](../packages/ui/src/roving.ts) moves the focus among tabs
and toggles with the arrow keys. The select is the browser's own, and
[`options.ts`](../packages/ui/src/options.ts) reads its entries. The range
slider, the number, code and file fields are native inputs too, over
[`range.ts`](../packages/ui/src/range.ts),
[`number.ts`](../packages/ui/src/number.ts),
[`code.ts`](../packages/ui/src/code.ts) and
[`files.ts`](../packages/ui/src/files.ts).

The combobox and the command list share their rows.
[`match.ts`](../packages/ui/src/match.ts) holds the types of the entries and
finds those that fit a search. [`listbox.ts`](../packages/ui/src/listbox.ts)
moves the highlight while the focus stays in the input.
[`combobox.ts`](../packages/ui/src/combobox.ts) keeps one value over them, and
[`command.ts`](../packages/ui/src/command.ts) runs the command that is picked or
whose shortcut is pressed. Each adapter draws the rows in `rows.tsx`.

[`packages/vapor`](../packages/vapor) holds Vue parts written as templates, so
that the compiler can turn them into direct DOM updates. They write the markup
of the parts in `packages/vue` and use the same behaviour modules.
[`parity.test.ts`](../packages/vapor/tests/parity.test.ts) runs one scene on
both and compares them. The app compiles the `.vue` files with its own Vue
plugin.

`mount` sizes the backing store to the canvas's box at up to 2 device pixels,
capped at `maxWidth`. It draws only while the canvas is on screen, the document
is visible and the canvas is not hidden by CSS, so a sticky stage's inactive
figures stop drawing. When motion is off it draws the scene's `still` time once
per change. The canvas's `data-scene-state` says which case holds: `running`,
`paused`, `still` or `unsupported`.

[`clock.ts`](../packages/ui/src/clock.ts) runs every mounted scene from one
`requestAnimationFrame` loop. The loop stops when no scene asks for another
frame, and `wake()` starts it again.

[`motion.ts`](../packages/ui/src/motion.ts) decides whether motion is allowed:
not under `prefers-reduced-motion: reduce`, and not while `<html>` has
`data-motion="off"`. Both are watched, so a scene follows a change live.

[`gl.ts`](../packages/ui/src/gl.ts) owns one offscreen WebGL2 context for the
page, because browsers cap live contexts per page. A scene renders into the
corner of that canvas and `present` copies the result into its own 2D canvas.
Programs and textures are cached by key; the caches clear when the context is
lost and the scenes redraw when it is restored.

## Framework adapters

Each adapter turns a scene into a component with the same contract. A prop named
after a key of the scene's `defaults` is a scene option and updates the scene
with `set`. Every other prop goes to the canvas. A scene option left unset, or
removed later, takes its default through `resolveOptions` in
[`scene.ts`](../packages/ui/src/scene.ts). `maxWidth` caps the backing store and
remounts the scene when it changes. On the server each component renders a bare
canvas marked with `data-scene`, and each package's `tests/ssr` test checks it.

| Package               | Entry                                          | Builds a component with                                     |
| --------------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| `@risinghq/ui/solid`  | [`index.tsx`](../packages/solid/src/index.tsx) | `sceneComponent(scene)`, on the `createScene` primitive     |
| `@risinghq/ui/react`  | [`index.tsx`](../packages/react/src/index.tsx) | `sceneComponent(scene)`, on the `useScene` hook             |
| `@risinghq/ui/vue`    | [`index.ts`](../packages/vue/src/index.ts)     | `sceneComponent(scene)`, with props typed from the defaults |
| `@risinghq/ui/svelte` | [`index.ts`](../packages/svelte/src/index.ts)  | `sceneComponent(scene)`, on `SceneCanvas.svelte`            |

Each package has one entry per effect: `./fluid` exports `Fluid`, `./ascii`
exports `Ascii` and `./shot` exports [`Shot`](#shot).

```tsx
import { Fluid } from "@risinghq/ui/solid/fluid";

<Fluid phrase="Hello" wave={0.41} class="hero" aria-label="A fluid gradient" />;
```

### Type checking

`bun run typecheck` runs four checks. Each framework types its markup
differently, and a server on Cloudflare types the page differently:

- `tsc` on [`tsconfig.json`](../tsconfig.json): the core, React, Vue and the
  site.
- `tsc -p` [`tsconfig.solid.json`](../tsconfig.solid.json): Solid, whose JSX
  compiles against `@solidjs/web`.
- `tsc -p` [`tsconfig.worker.json`](../tsconfig.worker.json): the core and Solid
  beside the types of a Cloudflare Worker. Those redeclare `Element.append` and
  `prepend` for its HTML rewriter, so the core uses `appendChild`,
  `insertBefore` and `replaceChildren`.
- `svelte-check` on [`tsconfig.svelte.json`](../tsconfig.svelte.json): Svelte.

[`vitest.config.ts`](../vitest.config.ts) compiles Solid for the tests. It sets
the node environment so Solid resolves its server build.

The test files do not run in isolation: a worker keeps its modules, and
[`keep-browser.ts`](../scripts/keep-browser.ts) keeps its Chromium. A test calls
`chromium.launch()` and `close()` as usual and gets a share of that browser with
pages of its own. A file whose tests mostly wait uses `describe.concurrent`, and
those tests take `expect` from their argument, since the imported one loses
track of which test polls.

### Shell, layout and element components

`@risinghq/ui/solid`, `/react`, `/vue` and `/svelte` render the shells and
primitives of `layout.css` and `shell.css` as components. Each one renders the
markup the CSS documents, passes native attributes through and merges `class`
(`className` in React), so a page composes the frame from parts. Every class the
kit styles starts with `ui-`, so a project can name its own `.page` or `.tile`
without meeting ours; [`class-names.ts`](../scripts/class-names.ts) fails the
lint on one that does not. The table links the Solid files;
[`packages/react/src`](../packages/react/src) holds a file of the same name with
the same exports and props. `LogoRow` takes one `<li>` for each logo, and
`SidebarLink` takes a `label` string, which is also its tooltip on the collapsed
rail.

In Solid, a prop that holds markup builds it again at each read. When a server
and a browser read it a different number of times, the page loses that markup. A
part therefore reads such a prop once: in a `<Show>` that hands the value to its
child, or in `children()` or `createMemo()`.
[`markup-reads.ts`](../scripts/markup-reads.ts) fails the lint on a second read,
and [`demos.test.ts`](../packages/solid/tests/demos.test.ts) hydrates each demo
of the site.

The Vue files are render functions in plain `.ts`, so `tsc` checks them with no
`.vue` compiler. [`component.ts`](../packages/vue/src/component.ts) gives each
one its props, takes children from the default slot, and lets a named slot fill
the prop of its name. `LogoRow` takes a `logos` array there. Buttons, overlays,
fields and disclosures are the kit's own code on the cores in `packages/ui`, not
@ui-sdk, and render the same `data-slot` markup.

[`scripts/vue-from-solid.ts`](../scripts/vue-from-solid.ts) writes each Vue file
that Solid and React have and nobody wrote by hand. A written file says so on
its first line. They read state through a function, as Solid does, on
[`part.ts`](../packages/vue/src/part.ts). A construct the script does not know
stops it with the line. The other Vue files are written by hand.

`bun run lint` fails when a written file is older than its source, and
[`scripts/vue-parts.ts`](../scripts/vue-parts.ts) when Vue lacks a part that
Solid and React both export.
[`vue-parity.test.tsx`](../packages/solid/tests/vue-parity.test.tsx) and
[`vue-demos.test.tsx`](../packages/solid/tests/vue-demos.test.tsx) compare the
markup of the two, and [`demos.test.ts`](../packages/vue/tests/demos.test.ts)
hydrates each demo of the site in Vue.

[`scripts/svelte-from-solid.ts`](../scripts/svelte-from-solid.ts) writes every
Svelte component from the Solid one: a `.svelte` file for each part, and a `.ts`
file with the names of the module. It asks TypeScript for the types, since a
prop that holds markup becomes a snippet and one that holds text does not. The
files stand on [`part.ts`](../packages/svelte/src/part.ts), which also lets a
caller bind `open` where the part reports `onOpenChange`. Written by hand are
that file, the canvas, `fill` and the bare elements in `src/bare`. The runes are
in [`runes.svelte.js`](../packages/svelte/src/runes.svelte.js): no file here may
end in `.svelte.ts`, which Vite cannot prebundle for a project's dev server.
[`prebundle.test.ts`](../packages/svelte/tests/prebundle.test.ts) prebundles
every module as that server does.
[`svelte-demos.test.tsx`](../packages/solid/tests/svelte-demos.test.tsx)
compares the markup with Solid's, and
[`demos.test.ts`](../packages/svelte/tests/demos.test.ts) hydrates each demo.

| Entry                                                                      | Exports                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`./shell`](../packages/solid/src/shell.tsx)                               | `AppShell` (`frame` `page` or `viewport`), `AppHeader`, `Logo`, `Sidebar`, `SidebarSection`, `SidebarLink`, `CollapseButton`, `MenuButton`, `SkipLink`, `Main`, `Topbar`, `Panel`, `Site`, `SiteLogo`, `SiteHeader`, `SiteFooter`, `FooterSection`                                                     |
| [`./layout`](../packages/solid/src/layout.tsx)                             | `PageHeader`, `SectionHeader`, `Toolbar`, `Columns`, `Split`, `Bento`, `BentoTile`, `CardGrid`                                                                                                                                                                                                         |
| [`./elements`](../packages/solid/src/elements.tsx)                         | `Badge`, `Status` (`tone`), `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`, `Stat` (`chart` under the numbers), `Table`, `EmptyState`, `Skeleton`, `Spinner`, `Kbd`, `Snippet`, `Note`, `Breadcrumbs`, `DescriptionList`, `PointList`                               |
| [`./chart`](../packages/solid/src/chart.tsx)                               | `LineChart`, `BarChart`, `Sparkline`, `BarList`, `Tracker`, built on the geometry in [`@risinghq/ui/chart`](../packages/ui/src/chart.ts)                                                                                                                                                               |
| [`./blocks`](../packages/solid/src/blocks.tsx)                             | `Dashboard`, `StatRow`, `SettingsPage`, `SettingsSection` (a form card), `SettingsRow`, `ListDetail` (`items`, `itemKey`, `label`, `detail`), `Hero` (`layout`), `LogoRow`, `Features` (`layout`), `Steps`, `Testimonials`, `Pricing` (`layout`), `FAQ`, `CallToAction`; a page footer is `SiteFooter` |
| [`./comparison`](../packages/solid/src/comparison.tsx)                     | `Comparison` (`plans`, `groups`, `pick`): plans in columns and features in rows, one plan at a time on a narrow screen                                                                                                                                                                                 |
| [`./dialog`](../packages/solid/src/dialog.tsx)                             | `Dialog` (`trigger`, `title`, `description`, `actions`), `DialogClose`; `./drawer`, `./popover`, `./tooltip`, `./hover-card` and `./toast` hold the rest                                                                                                                                               |
| [`./menu`](../packages/solid/src/menu.tsx)                                 | `Menu` (`label`, `items`: items, groups and separators, `onAction`)                                                                                                                                                                                                                                    |
| [`./accordion`](../packages/solid/src/accordion.tsx)                       | `Accordion` (`items`, `icon`) and its parts `AccordionRoot`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger` (`icon`), `AccordionPanel`                                                                                                                                                         |
| [`./bare/accordion`](../packages/solid/src/bare/accordion.tsx)             | The same five parts with no look                                                                                                                                                                                                                                                                       |
| [`./navigation-menu`](../packages/solid/src/navigation-menu.tsx)           | `NavigationMenu` (`label`, `items`, `icon`, `sideOffset`) and its parts `NavigationMenuRoot`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger` (`icon`), `NavigationMenuContent`, `NavigationMenuLink` (`icon`, `description`), `NavigationMenuViewport`, `NavigationMenuIndicator` |
| [`./bare/navigation-menu`](../packages/solid/src/bare/navigation-menu.tsx) | The same eight parts with no look                                                                                                                                                                                                                                                                      |
| [`./disclosure`](../packages/solid/src/disclosure.tsx)                     | `Tabs` over an `items` array, `Collapsible` (`title`), and `Accordion` from `./accordion`                                                                                                                                                                                                              |
| [`./avatar`](../packages/solid/src/avatar.tsx)                             | `Avatar` (`name`, `src`): the image, or the initials of `name` until it loads                                                                                                                                                                                                                          |
| [`./docs`](../packages/solid/src/docs.tsx)                                 | `DocsHeader`, `DocsSidebar`, `DocsPage`, `LinkCards`, `CodeBlock`, `Example` (`html` or `src`), `Demo` (`title`), `Swatches`, and the `DocsLink`, `DocsGroup`, `DocsHeading` and `LinkCard` types                                                                                                      |
| [`./search`](../packages/solid/src/search.tsx)                             | `Search` (`items`, `emptyItems`): a command list in a dialog, opened by its trigger, Cmd-K, Ctrl-K or `/`, that goes to the chosen item's `value`                                                                                                                                                      |
| [`./prefs`](../packages/solid/src/prefs.tsx)                               | `ThemeSelect`, `ContextSelect`, `SchemeToggle`, `MotionToggle`, on `@risinghq/ui/theme/prefs`                                                                                                                                                                                                          |
| [`./button`](../packages/solid/src/button.tsx)                             | `Button` (`variant`, `size`)                                                                                                                                                                                                                                                                           |
| [`./field`](../packages/solid/src/field.tsx)                               | `FormField`, the frame every control below sits in (`label`, `description`, `error`, `name`, `disabled`), `TextField` and `TextareaField`                                                                                                                                                              |
| [`./checkbox`](../packages/solid/src/checkbox.tsx)                         | `Checkbox` and `Switch`, each inside its label                                                                                                                                                                                                                                                         |
| [`./select`](../packages/solid/src/select.tsx)                             | `Select` (`options`: strings, items, groups, separators)                                                                                                                                                                                                                                               |
| [`./combobox`](../packages/solid/src/combobox.tsx)                         | `Combobox` (`options`: strings, items, groups and separators; `empty`): a filtered list that keeps one value                                                                                                                                                                                           |
| [`./command`](../packages/solid/src/command.tsx)                           | `Command` (`items`, `emptyItems`, `onAction`): commands under a search field, run by a pick or by their shortcut                                                                                                                                                                                       |
| [`./choice`](../packages/solid/src/choice.tsx)                             | `SegmentedControl` and `RadioGroup` over `options`, `Toggle`, and `ToggleGroup` over `items`                                                                                                                                                                                                           |
| [`./range`](../packages/solid/src/range.tsx)                               | `Slider`, `Progress` (`value` or `null`) and `Meter`                                                                                                                                                                                                                                                   |
| [`./pagination`](../packages/solid/src/pagination.tsx)                     | `Pagination` (`pageCount`, `onPageChange` or `getHref`)                                                                                                                                                                                                                                                |
| [`./scroll-area`](../packages/solid/src/scroll-area.tsx)                   | `ScrollArea` (`label`, `height`)                                                                                                                                                                                                                                                                       |
| [`./carousel`](../packages/solid/src/carousel.tsx)                         | `Carousel` (`label`, `slides`, `loop`, `interval`) and its eight parts                                                                                                                                                                                                                                 |
| [`./fade-carousel`](../packages/solid/src/fade-carousel.tsx)               | `FadeCarousel`, which takes the props of `Carousel` and fades, and its seven parts                                                                                                                                                                                                                     |
| [`./bare/fade-carousel`](../packages/solid/src/bare/fade-carousel.tsx)     | The same parts and `FadeCarouselPlayToggle` with no look                                                                                                                                                                                                                                               |
| [`./measured-marquee`](../packages/solid/src/measured-marquee.tsx)         | `MeasuredMarquee`, which takes the props of `Marquee` and `speed`, and fills the row                                                                                                                                                                                                                   |
| [`./bare/carousel`](../packages/solid/src/bare/carousel.tsx)               | The same parts and `CarouselPlayToggle` with no look                                                                                                                                                                                                                                                   |

`AppShell` and `SiteHeader` call `startShell()` while they are mounted. `Panel`
with `onClose` renders a close button and calls `onClose` on Escape; the page
decides whether the panel renders. `Snippet` copies its `code` to the clipboard
from its button.

`DocsHeader` holds every interactive part of a docs site: the logo, `Search`,
the look controls and the repository link. It is the one part to hydrate.
`DocsSidebar` and `DocsPage` render static around the page body. The controls
start at the server's defaults and read `<html>` once the page settles, so
hydration matches the server markup. `Example` shows its code in a native
`<details>`, open when the code is 24 lines or fewer, so it needs no script.

```tsx
<AppShell frame="viewport">
  <Sidebar>...</Sidebar>
  <Main>
    <Topbar>...</Topbar>
    <PageHeader title="Invoices" actions={...} />
  </Main>
  <Panel onClose={close}>...</Panel>
</AppShell>
```

## Fluid

[`packages/ui/src/fluid/index.ts`](../packages/ui/src/fluid/index.ts) is the
fluid scene. One fragment shader,
[`shader.ts`](../packages/ui/src/fluid/shader.ts), draws every view, and its
`u_stage` uniform says how far down the effect stack a view goes: gradient,
twist, text, ripple height map, refraction, then lighting. The gradient and the
ripple are functions of the pixel's position, so only the text is a texture.

[`text.ts`](../packages/ui/src/fluid/text.ts) draws the typed part of the phrase
into a 2D canvas and returns the caret's position. The layout comes from the
whole phrase, so lines hold still while it types. The ripple eases toward the
caret, or toward the pointer for 1.8 s after it moves when the `pointer` option
is on. When motion is off the phrase shows in full.

## ASCII

[`packages/ui/src/ascii/index.ts`](../packages/ui/src/ascii/index.ts) is the
ascii scene. It draws a source frame as glyphs: the background keyed out, the
brightness cut into bands, one glyph per band, a blue rim around the silhouette,
and a swell that follows the pointer while it is over the canvas.

```ts
import { mount } from "@risinghq/ui";
import { ascii, videoSource } from "@risinghq/ui/ascii";

const clip = videoSource("/hand.mp4");
mount(ascii, hero, { source: clip });
mount(ascii, figure, { source: clip, stage: "band", band: 2, pointer: false });
```

```mermaid
flowchart LR
  source[video, image or camera frame] --> build
  build --> key[keyBackground or the source's matte]
  key --> field[toField]
  field --> extract
  field --> rim
  extract --> draw[drawStage]
  rim --> draw
```

[`source.ts`](../packages/ui/src/source.ts) defines `Source`, which the ascii
and dither scenes share and re-export. It hands out the current `SourceFrame`
and calls its listeners when a new frame is ready, so a scene redraws only then.
A new frame is a new object. `videoSource` plays a clip muted and looped; when
motion is off it pauses on its `still` second and resumes when motion returns.
`imageSource` takes a URL, an image, a bitmap or a canvas. A `source` option
given as a URL opens one source per canvas; a source object can feed many
canvases.

[`build.ts`](../packages/ui/src/ascii/build.ts) runs the pipeline on a frame at
a 360 px working size. It uses the frame's matte when it has one and keys the
background otherwise. The result is cached on the frame object by `cols` and
`glyphs`, so a hero and five figures on one source run the pipeline once per
frame.

[`pipeline.ts`](../packages/ui/src/ascii/pipeline.ts) holds the pure steps, each
tested in
[`tests/ascii-pipeline.test.ts`](../packages/ui/tests/ascii-pipeline.test.ts):

| Function        | Result                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keyBackground` | Alpha per pixel from its colour distance to a backdrop blended from a robust quadratic fit to each side, then holes the outside cannot reach set opaque.           |
| `toField`       | Alpha-weighted luma and coverage per cell.                                                                                                                         |
| `extract`       | A band per inside cell, cut at quantiles so each band covers twice the area of the one below, and a level from luma stretched between its 2nd and 98th percentile. |
| `rim`           | The first cells on the lit side of each row's run of inside cells, by depth; runs narrower than `minRun` get none.                                                 |

[`render.ts`](../packages/ui/src/ascii/render.ts) draws one of `STAGES` into the
canvas: the source, the keyed frame, a band matte, a glyph tile, a matted tile
or the final stack. Glyphs are white sprites cached per glyph and size. In the
final stack, a glyph's opacity follows its cell's level, and rows rise in from
the bottom when a source starts unless `reveal` is off or motion is off.

## Dither

[`packages/ui/src/dither/index.ts`](../packages/ui/src/dither/index.ts) is the
dither scene. It draws a source, or a slow drifting noise field when `source` is
null, in `levels` tones between `ink` and `paper`. One fragment shader,
[`shader.ts`](../packages/ui/src/dither/shader.ts), cuts the canvas into square
cells of `cell` CSS pixels and compares each cell's brightness with a threshold
from a Bayer matrix of size 2, 4 or 8, or from noise. `u_stage` stops it after
the tone, the cells or the flat tones, for the breakdown. The source is cropped
to cover the canvas. `ink` and `paper` take any CSS colour, theme variables
included, and are re-read when the theme changes. The pointer lights the cells
around it while it is over the canvas.

```ts
import { mount } from "@risinghq/ui";
import { dither } from "@risinghq/ui/dither";

mount(dither, canvas, { source: "/hand.mp4", pattern: "bayer-8", levels: 3 });
```

## Engraving

[`packages/ui/src/engraving/index.ts`](../packages/ui/src/engraving/index.ts)
draws solids in contour lines on a 2D canvas. A `Solid` is a function of a point
in the cube -1..1 that is negative inside.
[`contour.ts`](../packages/ui/src/engraving/contour.ts) cuts it at `cuts`
heights and traces each cut into closed loops, once per solid. A frame turns the
loops and paints them from the far cut to the near one, each filled with `paper`
and outlined in `ink`, so a near cut hides the lines behind it.

With several `solids`, a plane moves up and swaps one for the next as `progress`
runs from 0 to 1. A null `progress` follows the `--scrub` of a `data-scrub`
ancestor.

```ts
import { mount } from "@risinghq/ui";
import { coin, engraving, type Solid } from "@risinghq/ui/engraving";

const ball: Solid = (x, y, z) => Math.hypot(x, y, z) - 0.9;
mount(engraving, canvas, { solids: [coin, ball], progress: null });
```

## Shot

[`packages/ui/src/shot/index.ts`](../packages/ui/src/shot/index.ts) films
markup, not a canvas, so it is not a scene. `shoot(frame, set, options)` turns
`set` in 3D inside `frame`, on the same clock, motion rules and presence as a
scene. `frame` carries `data-shot-state`: `running`, `paused` or `still`.

```ts
import { shoot } from "@risinghq/ui/shot";

const filming = shoot(frame, set, { aperture: 28, speed: 16 });
filming.set({ stage: "tilt" });
filming.destroy();
```

Each shot is a pose: the point of the set held at the frame's centre, the X, Y
and Z angles, the zoom (1 fits the set's width to the frame) and the focus.
`poseAt` gives the pose at a time: the shot of that time, drifted
`speed × (t − hold/2)` pixels along `heading`, so every cut keeps one speed. The
`flat` stage fits the whole set untilted, `tilt` holds the first shot, and
`drift` and `final` move. Zoom and aperture scale with the frame, so a small
figure frames the shot as a full-screen hero does.

[`lens.ts`](../packages/ui/src/shot/lens.ts) builds the depth of field. A tilted
plane's distance from the focal plane changes linearly along one screen
direction, which `slope` finds from the angles. Five overlay layers blur what is
behind them by `backdrop-filter`, each twice the one before, and `masks` gives
each a linear gradient that shows it where its blur matches the distance.
[`tests/shot-lens.test.ts`](../packages/ui/tests/shot-lens.test.ts) checks the
slope and the masks. The lens runs only in the `final` stage.

The adapters render `<div data-shot><div data-shot-set>children</div></div>` and
call `shoot` on mount. Props named after `shot.defaults` are options; the rest
go to the frame.

## Walkthrough

A walkthrough is a list of steps beside a sticky stage. Each step has a figure,
and the stage shows the figure of the step nearest the reading line.

```tsx
import { Walkthrough } from "@risinghq/ui/solid/walkthrough";

<Walkthrough
  label="Breakdown"
  steps={[
    { title: "Start", text: "…", pill: "Footage in!", figure: <Fluid /> },
  ]}
/>;
```

[`packages/ui/src/walkthrough.ts`](../packages/ui/src/walkthrough.ts) is the
behaviour. `walkthrough(root)` finds the parts by `data-slot`: the
`walkthrough-step` items, one `walkthrough-figure` per step inside the
`walkthrough-stage`, the `walkthrough-pill` and a `walkthrough-wipe` canvas. On
scroll and resize, throttled to a frame, it marks the nearest step and its
figure with `data-active`, sets the pill to the step's text, and covers the swap
with a square-pixel wipe in the theme's colours. With motion off the figure
changes at once. It returns a teardown.

[`packages/solid/src/walkthrough.tsx`](../packages/solid/src/walkthrough.tsx)
renders the parts and runs the behaviour once the root exists. A step's `notes`
render as labelled asides; a figure with more than one child becomes a 2×2 grid.
The Walkthrough rules in
[`walkthrough.css`](../packages/theme/src/walkthrough.css) lay the steps and the
sticky stage in two columns, and stack them when the container is narrower than
40rem.

## The site

[`apps/site`](../apps/site) is a static Astro build.
[`astro.config.ts`](../apps/site/astro.config.ts) adds MDX and the Solid, React,
Vue and Svelte renderers. React compiles `src/react/` and `packages/react`;
Solid compiles `src/solid/`, `examples/`, `packages/solid` and the JSX that
`@ui-sdk/solid` ships under its `solid` export condition, which the server build
bundles in place of the browser build.

### Documentation pages

[`src/shell/nav.ts`](../apps/site/src/shell/nav.ts) is the one registry of
documentation pages, in five groups: Start, Foundations, Components, Patterns
and Effects. Each entry has a title, an href, a description and a `source`.
[`src/pages/[...slug].astro`](../apps/site/src/pages/[...slug].astro) builds
every entry from `docs/<source>.mdx`, which holds the page body. A new page is
one entry in `nav.ts` and one file in [`docs/`](../apps/site/docs).

[`src/layouts/Doc.astro`](../apps/site/src/layouts/Doc.astro) builds the page
from `@risinghq/ui/solid/docs` and `/shell`, with `data-context="app"`, the
group name, the heading and a lead built from the description. A page with
`lead: own` in its frontmatter writes its own `div.ui-lead`. A component,
pattern or effect page opens with its import lines:
[`src/shell/imports.ts`](../apps/site/src/shell/imports.ts) takes the component
named by the slug, or those listed under `parts`, and finds the module in the
kit's source. `parts: []` states that a page documents none, and a name missing
from Solid or React fails the build. The home page sets `page: home`: the layout
drops the page frame, and the page writes its own hero, a board of live kit
parts (`.ui-specimens`) and the section cards. From the same registry the layout
fills:

- the header, a `client:load` island, with the search over every page and
  section from [`src/shell/docs.ts`](../apps/site/src/shell/docs.ts), the page
  list while the query is empty, and the theme and size-context selects;
- the sidebar, marking the current page with `aria-current="page"`;
- the table of contents, from the page's markdown `##` and `###` headings, when
  it has two or more;
- the previous and next links, in registry order;
- the page's CSS cost, from
  [`src/shell/cost.ts`](../apps/site/src/shell/cost.ts).

`cost.ts` builds an app from the page's examples and demo with Vite, Solid and
the kit's plugin, and builds one with the theme alone. The page shows the
gzipped difference between the two style sheets. A page with no examples shows
no cost. Each page is its own build, because tree-shaking decides which kit
rules survive. The first page rendered starts every page's build on a pool of
worker threads, one per core, which run
[`src/shell/cost-worker.ts`](../apps/site/src/shell/cost-worker.ts) from source.

A page imports `LinkCards` and `Swatches` from `@risinghq/ui/solid/docs`, and
the markdown code blocks render as its `CodeBlock`. Two Astro parts in
`src/shell/` feed it the site's data:
[`Children.astro`](../apps/site/src/shell/Children.astro) shows the other pages
of the current group as `LinkCards`, and
[`Example.astro`](../apps/site/src/shell/Example.astro) reads
`examples/NAME.html` or `examples/NAME/app.tsx` into an `Example`.

[`src/layouts/Base.astro`](../apps/site/src/layouts/Base.astro) is the document
around every themed page. Its inline script is `prefsPrePaint` from
`@risinghq/ui/theme/prefs`, and it preloads the Geist and Geist Mono latin font
files. A page under `/examples/` restores the shell state with `shellPrePaint`
in place of the size context.

A component page imports its demo from its own file in
[`src/solid/demos/`](../apps/site/src/solid/demos), built from
`@risinghq/ui/solid` parts inside a `Demo`. It places the demo in a
`div.demo-slot` as a `client:load` island. Astro renders the demo at build time,
so the page paints at its final height, and hydrates it in the browser.

The pages under `/layout/`, `/blocks/`, `/elements/`, `/motifs/`, `/motion/` and
`/scroll/` redirect to their place in the five groups, listed in
`astro.config.ts`.

`/frameworks/` holds one island per adapter. Each renders the fluid scene in a
`.ui-demo-stage` with a phrase field bound to that framework's state:
[`src/solid/FluidDemo.tsx`](../apps/site/src/solid/FluidDemo.tsx),
[`src/react/FluidDemo.tsx`](../apps/site/src/react/FluidDemo.tsx),
[`src/vue/FluidDemo.ts`](../apps/site/src/vue/FluidDemo.ts) and
[`src/svelte/FluidDemo.svelte`](../apps/site/src/svelte/FluidDemo.svelte).
`/solid/`, `/react/`, `/vue/` and `/svelte/` redirect to its sections.

The Worker in [`wrangler.jsonc`](../wrangler.jsonc) serves `apps/site/dist` as
static assets on ui.rising.sh.

### Live examples

A documentation page writes `<Example name="NAME" />`, and
[`Example.astro`](../apps/site/src/shell/Example.astro) shows the example from
[`examples/`](../apps/site/examples) with its source, so one file is both:

- `examples/NAME.html` is a fragment. It renders inline in a `.preview` box
  above a `pre` that holds the same file.
- `examples/NAME/app.tsx` is a Solid app, mounted by the page
  `src/pages/examples/NAME.astro`. It renders in an `iframe`, since a shell owns
  the window and `<html>`, with a link to the full page and `app.tsx` below it.
  [`sync.ts`](../apps/site/examples/sync.ts) keeps the frame on the theme and
  scheme the reader picks on the page.

An unknown name fails the build. `tsconfig.solid.json` type-checks each
`app.tsx` against the components it imports.

### Effect playgrounds (`/effects/`)

The enter, stagger, reveal and view-transition pages show `motion.css` through
live examples. Each effect page (`ascii`, `dither`, `engraving`, `fluid`,
`shot`) writes `<EffectPlayground client:load effect="NAME" />`, a Solid island
in [`src/solid/playground.tsx`](../apps/site/src/solid/playground.tsx). It fills
the package `Playground` from `@risinghq/ui/solid/docs` with the stage (the
package component of that name, or a `Shot` of the stat and table examples), one
package field per control, and the code in the framework the reader picks.

[`src/motion/effects.ts`](../apps/site/src/motion/effects.ts) lists each
effect's controls. A control's key names an option, and `colors.0` names one
item of an array option. `changed` keeps the effect's base options and those
that differ from the scene's defaults, so the snippet holds only what the reader
changed. [`src/motion/snippet.ts`](../apps/site/src/motion/snippet.ts) writes
the code for plain TypeScript and for each adapter. The island keeps the control
values in one signal, passes `changed` to the scene as props, and keeps the
framework choice in `localStorage` for every playground. Reset puts the controls
back and leaves the framework alone.

### Effect breakdowns

The fluid, ascii and shot pages end in a `## Breakdown` section: a
`client:visible` island that fills the package `Walkthrough` with steps whose
notes say what the After Effects artist did and what the web version does.
`/fluid/`, `/hand/` and `/shot/` redirect to those sections.

- [`src/solid/FluidWalkthrough.tsx`](../apps/site/src/solid/FluidWalkthrough.tsx)
  gives each step a `Fluid` at one stage.
- [`src/solid/AsciiWalkthrough.tsx`](../apps/site/src/solid/AsciiWalkthrough.tsx)
  draws every figure from one shared source: the clip, the camera or a dropped
  photo. A source replaces the last one once it is ready, and a newer choice
  cancels an older one that is still opening.
  [`src/hand/camera.ts`](../apps/site/src/hand/camera.ts) is the camera source.
  It runs MediaPipe's selfie segmenter on each video frame and hands out the
  mirrored frame with a person matte. It keeps handing out frames with motion
  off, since the camera is live input. The segmenter loads on the first click of
  Camera.
- [`src/solid/ShotWalkthrough.tsx`](../apps/site/src/solid/ShotWalkthrough.tsx)
  films the stat and table examples at each `Shot` stage.

[`src/solid/notes.ts`](../apps/site/src/solid/notes.ts) builds the After Effects
and web notes.
