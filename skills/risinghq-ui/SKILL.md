---
name: risinghq-ui
description:
  Add a risinghq/ui effect (fluid gradient, ASCII glyphs, moving glyph fields, dithered picture,
  engraved solid, cinematic shot of live markup) to a Solid, React, Vue or Svelte project
  from the @risinghq/ui package, and set its options; or give a site the shared
  risinghq theme (Geist type, colour roles, spacing tokens, enter, stagger and
  scroll-reveal motion) and its components: date and time pickers, forms, data
  tables, charts, menus, dialogs, page blocks. Use when a project that has
  @risinghq/ui needs any interface part, or wants one of the effects on
  ui.rising.sh or the risinghq look.
---

# risinghq/ui effects

A scene draws into a canvas; a shot films the markup inside it. The project
imports both from the `@risinghq/ui` package and does not copy its files.

Before you build a new page, settle its first screen, typeface, colours and main
picture. The package gives the page its controls, states and tokens. It does not
choose a composition.

## Install

```sh
bun add @risinghq/ui
```

The package ships TypeScript and CSS source that the project's Vite, Astro or
Bun build compiles.

The package brings no dependencies of its own. Add what the imports use: the
framework, `@ui-sdk/core` with the framework's `@ui-sdk` adapter for components,
and the font packages `fonts.css` or `theme-fonts.css` import. A missing one
fails the build with an unresolved import that names it.

A Solid project runs Solid 2: `solid-js@^2` and `@solidjs/web@^2`, not the
`next` tag. Its `tsconfig.json` sets `"jsx": "preserve"` and
`"jsxImportSource": "@solidjs/web"`. An Astro one adds `@astrojs/solid-js@^8`;
`astro check` needs `typescript@^6`. Read `node_modules/solid-js/skills/` before
you write Solid 2 code: `For`, `class` and effects changed from 1.x.

| Import path                     | Holds                                            |
| ------------------------------- | ------------------------------------------------ |
| `@risinghq/ui`                  | The runtime: mount, scene, clock, motion, source |
| `@risinghq/ui/<effect>`         | The scene                                        |
| `@risinghq/ui/<fw>/<effect>`    | The scene's component                            |
| `@risinghq/ui/theme.css`        | The theme                                        |
| `@risinghq/ui/theme/<file>.css` | One theme file, such as `fonts.css`              |

Effects: `fluid`, `ascii`, `glyphs`, `dither`, `engraving`, `shot`. Frameworks:
`solid`, `react`, `vue`, `svelte`.

Complete when the import below typechecks and the page shows the canvas.

## Theme

Import the theme once, first in the global stylesheet: `@risinghq/ui/theme.css`
for plain CSS, or `@risinghq/ui/theme/tailwind.css` in place of
`@import "tailwindcss"` for Tailwind v4. It holds the tokens and the base
elements. Import what else the site's own markup uses, each from
`@risinghq/ui/theme/`: `layout.css` (`.ui-page`, `.ui-stack`), `shell.css`
(`.ui-app`), `form.css`, `motion.css` (`data-enter`, `data-reveal`),
`scroll.css` and `themes.css`. For the default Geist type, also import
`@risinghq/ui/theme/fonts.css`. A site with its own type loads its fonts and
sets `--font-body`, `--font-display` and `--font-mono`.

A named theme sets the whole look: `data-theme="console"` (dense product UI,
Inter), `ledger` (data and long reads, IBM Plex with serif headings), `stage`
(marketing, pill controls) or `arcade` (playful, inked edges and ledges), on
`<html>` or on any element. Import `@risinghq/ui/theme/theme-fonts.css` for
their faces.

An app with one look sets it in the build, not the markup. In a Vite project,
add `ui({ theme: "console", context: "app" })` from `@risinghq/ui/vite` to
`plugins` and leave `<html>` without `data-theme` or `data-context`. In an Astro
project, add the same call from `@risinghq/ui/astro` to `integrations`. It folds
the theme into `:root` and drops the CSS the app never uses.

The build reads names from your scripts and pages. For a class or `data-*` name
it cannot see, such as one that comes from an API, pass the files that name it:
`ui({ content: ["src/names.txt"] })`. An app with a `SchemeToggle` or a
`MotionToggle` adds `prefs: true` to that call, so the saved choice applies from
the first paint.

A project with its own brand writes its tokens after the theme import, in
`@layer rising-brand { :root, [data-context] { ... } }`, the shape of the files
in `@risinghq/ui/theme/brands/`. `data-scheme="dark"` or `"light"` on any
element flips the colour scheme of its subtree. Fills such as `Progress`, a
checked box and a slider take `--accent-fill` and `--on-accent`; a monochrome
brand sets those too, as `ledger.css` does.

Set `--hue` (0 to 360) on `:root` to tint the palette, and `--accent-hue` for a
second colour. Colours follow `color-scheme`; a dark-only site sets
`:root { color-scheme: dark }`. Style with the roles (`--surface`,
`--surface-raised`, `--fg`, `--fg-muted`, `--border`, `--accent`,
`--on-accent`), the `--space-*` and `--text-*` scales and `--radius-*`, not raw
values. The base styles zero every margin, so space blocks with `gap`, a margin
from the scale, or the layout classes, which all start with `ui-`:

- `.ui-site` on `<body>` with `.ui-site-header`, `<main>` and `.ui-site-footer`.
- `.ui-page`: the centred column; `data-width="narrow"` or `"wide"`.
- `.ui-section`: a block spaced by `--section-gap`.
- `.ui-stack` (`--stack-gap`), `.ui-cluster` (`--cluster-gap`), `.ui-auto-grid`
  (`--grid-min`, `--grid-gap`).
- `.ui-lead` for a summary paragraph and `.ui-prose` around rendered markdown.
- `data-nest` on a rounded box with boxes near its edge: it pads by
  `--nest-inset`, rounds by `--nest-radius` and gives its children the corners
  that match. Set `--nest-edge` to the width of a border it draws. Inside a
  menu, a board or another component, read `var(--radius-inner)` instead of
  working out a radius.

Complete when the page renders in its fonts and a token such as `var(--fg)`
resolves in devtools.

## Components

A component from `@risinghq/ui/<fw>/<part>` brings its own styles. A page that
writes the markup by hand, or uses `@ui-sdk` parts directly, imports
`@risinghq/ui/theme/components.css` right after the theme, or `part.css` and the
sheets of the parts it uses, such as `button.css`. Set variants as attributes:
`data-variant="primary" | "ghost" | "danger"` and `data-size="sm" | "lg"` on a
button, trigger or input. `data-align="center"` on `[data-slot="copy"]` centres
a heading and its lead. A checkbox, radio or select indicator left empty gets a
drawn mark; one with an icon shows the icon.

Before you write a page, list what it shows and what a person does there, and
find each of those in this table. Write by hand only what the table lacks. Paths
are under `@risinghq/ui/solid`, `/react`, `/vue` or `/svelte`, and each name has
a page at `https://ui.rising.sh/components/<name>/`.

| Need                                         | Name                                          | Import                                                                                                                                           |
| -------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pick a date or a date range                  | `date-field`                                  | `DateField`, `DateRangeField` from `/date-field`                                                                                                 |
| Pick a time                                  | `time-field`                                  | `TimeField` from `/time-field`                                                                                                                   |
| A month always in view                       | `calendar`                                    | `Calendar` from `/calendar`                                                                                                                      |
| Print a date or a range in words             | `date-field`                                  | `formatDate`, `formatDateRange` from `@ui-sdk/<fw>/date`                                                                                         |
| Text, long text                              | `field`                                       | `TextField`, `TextareaField` from `/field`                                                                                                       |
| A number, a password, a one-time code        | `number-field`, `password-field`, `otp-field` | `NumberField`, `PasswordField`, `OtpField` from the path of the same name                                                                        |
| One option of a list, with a search          | `select`, `combobox`                          | `Select` from `/select`, `Combobox` from `/combobox`                                                                                             |
| One of a few options in view                 | `radio-group`, `segmented-control`            | `RadioGroup`, `SegmentedControl` from `/choice`                                                                                                  |
| On or off                                    | `checkbox`, `switch`, `toggle`                | `Checkbox`, `Switch` from `/checkbox`, `Toggle` from `/choice`                                                                                   |
| A value on a scale                           | `slider`                                      | `Slider` from `/range`                                                                                                                           |
| A value in words inside the slider           | `slider`                                      | `PillSlider` from `/pill-slider`                                                                                                                 |
| Upload files                                 | `file-drop`                                   | `FileDrop` from `/file-drop`                                                                                                                     |
| A form with no script                        | `native`                                      | Plain HTML with `data-slot`                                                                                                                      |
| An action                                    | `button`                                      | `Button`, `LinkButton` from `/button`                                                                                                            |
| Commands under a button                      | `menu`                                        | `Menu` from `/menu`                                                                                                                              |
| Commands from a filtered list                | `command`                                     | `Command` from `/command`                                                                                                                        |
| A window, a side sheet                       | `dialog`, `drawer`                            | `Dialog` from `/dialog`, `Drawer` from `/drawer`                                                                                                 |
| A panel, a preview or a hint by its trigger  | `popover`, `hover-card`, `tooltip`            | `Popover`, `HoverCard`, `Tooltip` from the file of their name                                                                                    |
| A passing message                            | `toast`                                       | `Toaster`, `toast` from `/toast`                                                                                                                 |
| Places, routes or regions on a map           | `map`                                         | `MapView` from `/map`                                                                                                                            |
| A pipeline or flow chart, edited or viewed   | `flow`                                        | `Flow`, `FlowCanvas`, `FlowTools` from `/flow`                                                                                                   |
| A whiteboard: shapes, arrows, pen and text   | `canvas`                                      | `Canvas`, `CanvasBoard`, `CanvasTools`, `CanvasActions` and their lists from `/canvas`                                                           |
| Events in order, the progress of an order    | `timeline`                                    | `Timeline` from `/timeline`                                                                                                                      |
| A task or form in steps                      | `stepper`                                     | `Stepper` from `/stepper`                                                                                                                        |
| Files or items inside items                  | `tree`                                        | `Tree` from `/tree`                                                                                                                              |
| Panels with a handle to drag between them    | `resizable`                                   | `Resizable` from `/resizable`                                                                                                                    |
| Cards moved between columns (kanban)         | `board`                                       | `Board` from `/board`                                                                                                                            |
| A color to pick or type                      | `color-field`                                 | `ColorField` from `/color-field`                                                                                                                 |
| A trace, a build or a page load over time    | `waterfall`                                   | `Waterfall` from `/waterfall`                                                                                                                    |
| Rooms, people or machines against the clock  | `lanes`                                       | `Lanes` from `/lanes`                                                                                                                            |
| A month with marked days, as a wall calendar | `wall-calendar`                               | `WallCalendar` from `/wall-calendar`; `pageTurner` from `@risinghq/ui/page-turn`                                                                 |
| Agents that hand steps to each other, live   | `run-card`                                    | `RunCard`, `AgentGlyph` from `/run-card`                                                                                                         |
| Albums or projects in a deck that fans out   | `card-fan`                                    | `CardFan` from `/card-fan`                                                                                                                       |
| The time in one or more places               | `world-clock`                                 | `WorldClock` from `/world-clock`                                                                                                                 |
| Sort, search, page and select rows           | `data-table`                                  | `DataTable` from `/data-table`                                                                                                                   |
| Rows with no controls                        | `table`, `description-list`                   | `Table`, `DescriptionList` from `/elements`                                                                                                      |
| Rows of text with a badge or an action       | `list`                                        | Plain HTML with `data-slot`                                                                                                                      |
| Short titled points: features, steps, terms  | `point-list`                                  | `PointList` (`columns`, `frame`, `numbered`) from `/elements`                                                                                    |
| Values over time or by category              | `chart`, `sparkline`, `bar-list`, `tracker`   | `LineChart`, `BarChart`, `Sparkline`, `BarList`, `Tracker` from `/chart`                                                                         |
| A headline figure                            | `stat`                                        | `StatRow` from `/blocks`, or one `Stat` from `/elements`                                                                                         |
| Progress and measures                        | `progress`, `meter`                           | `Progress`, `Meter` from `/range`                                                                                                                |
| A button that shows the progress of its work | `progress-button`                             | `ProgressButton` from `/progress-button`, `ProgressIconButton` from `/progress-icon-button`, `ProgressSlideButton` from `/progress-slide-button` |
| A button for work of several steps           | `progress-button`                             | `ProgressStepsButton` from `/progress-steps-button`                                                                                              |
| A button that opens into a choice to confirm | `confirm-button`                              | `ConfirmButton` from `/confirm-button`                                                                                                           |
| A round button that parts into yes and no    | `confirm-button`                              | `ConfirmSplitButton` from `/confirm-split-button`                                                                                                |
| A button that shows progress and can stop it | `progress-button`                             | `ProgressCancelButton` from `/progress-cancel-button`                                                                                            |
| A send button that can be taken back         | `send-button`                                 | `SendButton` from `/send-button`                                                                                                                 |
| Start, back and next for a few steps         | `step-nav`                                    | `StepNav` from `/step-nav`                                                                                                                       |
| A microphone toggle that shows it listens    | `listen-button`                               | `ListenButton` from `/listen-button`                                                                                                             |
| A round button that opens a ring of icons    | `radial-menu`                                 | `RadialMenu` from `/radial-menu`                                                                                                                 |
| A button or card that turns into another     | `morph`                                       | `Morph` from `/morph`: build a one-off animated part from its views before writing CSS for it                                                    |
| Two or three choices behind the current one  | `bubble-select`                               | `BubbleSelect` from `/bubble-select`                                                                                                             |
| One of a few icons or photos, by a drag      | `wheel`                                       | `Wheel` from `/wheel`: turns the chosen one to the middle                                                                                        |
| One of many, circling the chosen one         | `orbit-picker`                                | `OrbitPicker` from `/orbit-picker`                                                                                                               |
| Notices or cards to throw off a pile         | `card-stack`                                  | `CardStack` from `/card-stack`                                                                                                                   |
| A list narrowed by the letters typed         | `match-list`                                  | `MatchList` from `/match-list`                                                                                                                   |
| What was picked flies to where it goes       | `flight`                                      | `flight(from, to)` from `@risinghq/ui/flight`                                                                                                    |
| A card or photo that opens to full screen    | `expand`                                      | `Expand` from `/expand`                                                                                                                          |
| A phone around an app or a picture of one    | `phone`                                       | `Phone` from `/phone`; `app` drops the frame on a real phone                                                                                     |
| The menu at the foot of an app               | `tab-bar`                                     | `TabBar` from `/tab-bar`; an item with an `href` is a link                                                                                       |
| The screens of an app, by its menu           | `screens`                                     | `Screens` from `/screens`: entrances on a screen play each time it is shown                                                                      |
| A share as a filled card with its number     | `meter-card`                                  | `MeterCard` from `/meter-card`                                                                                                                   |
| One bar of a few, such as the hours of a day | `bar-picker`                                  | `BarPicker` from `/bar-picker`                                                                                                                   |
| How far someone is, in numbered levels       | `level-picker`                                | `LevelPicker` from `/level-picker`                                                                                                               |
| One of a few chips, days or times            | `chip-picker`                                 | `ChipPicker` from `/chip-picker`                                                                                                                 |
| Two actions that part into two choices each  | `split-actions`                               | `SplitActions` from `/split-actions`                                                                                                             |
| A picture of the item under the pointer      | `hover-preview`                               | `HoverPreview` from `/hover-preview`                                                                                                             |
| Pages to leaf through like a book            | `notebook`                                    | `Notebook` from `/notebook`                                                                                                                      |
| A number picked on a ruler                   | `tick-slider`                                 | `TickSlider` from `/tick-slider`                                                                                                                 |
| A title that gives way to its actions        | `title-bar`                                   | `TitleBar` from `/title-bar`                                                                                                                     |
| Mark as done, with undo beside it            | `done-button`                                 | `DoneButton` from `/done-button`                                                                                                                 |
| A covered number to show or copy             | `secret-field`                                | `SecretField` from `/secret-field`                                                                                                               |
| Working or notes written by hand             | `ink`                                         | `Ink` from `/ink`                                                                                                                                |
| Loading, nothing yet                         | `spinner`, `skeleton`, `empty`                | `Spinner`, `Skeleton`, `EmptyState` from `/elements`                                                                                             |
| Labels and callouts                          | `badge`, `status`, `note`, `kbd`              | `Badge`, `Status`, `Note`, `Kbd` from `/elements`                                                                                                |
| How many things a group holds                | `count`                                       | `Count` from `/elements`                                                                                                                         |
| An icon by a label or alone in a button      | `icon`                                        | `Icon` from `/icon`, drawing an icon imported from `lucide`                                                                                      |
| A coloured icon that names a project or app  | `icon-tile`                                   | `IconTile` from `/elements`                                                                                                                      |
| A box                                        | `card`                                        | `Card` and its parts from `/elements`                                                                                                            |
| A rule between blocks                        | `divider`                                     | Plain HTML with `data-slot`                                                                                                                      |
| Code or a command to copy                    | `code-block`, `snippet`                       | `CodeBlock`, `Snippet` from `/elements`; `Code` from `/code`, coloured by language                                                               |
| A feature with a picture of the product      | `product-art`                                 | `FeatureGrid`, `FeatureTile`, `Vignette` and the pictures from `/art`                                                                            |
| A person                                     | `avatar`                                      | `Avatar` from `/avatar`                                                                                                                          |
| A status picked on a person's picture        | `avatar`                                      | `StatusPicker` from `/status-picker`                                                                                                             |
| Sections that open, panels in turn           | `accordion`, `collapsible`, `tabs`            | `Accordion` (`variant="cards"` splits the open one off), `Collapsible`, `Tabs` (`variant="steps"` swaps a picture) from `/disclosure`            |
| A site's main links                          | `navigation-menu`                             | `NavigationMenu` from `/navigation-menu`                                                                                                         |
| Place in a site or a page                    | `breadcrumbs`, `contents`, `pagination`       | `Breadcrumbs` from `/elements`, `Contents` from `/contents`, `Pagination` from `/pagination`                                                     |
| Search a site                                | `search`                                      | `Search` from `/search`                                                                                                                          |
| Slides                                       | `carousel`                                    | `CarouselRoot` and its parts from `/carousel`, `FadeCarousel` from `/fade-carousel`                                                              |
| A silent loop, or a third-party player       | `video`                                       | `Video`, `VideoEmbed` from `/video`                                                                                                              |
| A spoken video with captions                 | `video-player`                                | `VideoPlayer` from `/video-player`                                                                                                               |
| A recording, its chapters and transcript     | `audio`                                       | `Audio`, `AudioChapters`, `AudioTranscript`, `AudioJump` from `/audio`                                                                           |
| A voice note to record and send              | `voice-recorder`                              | `VoiceRecorder` from `/voice-recorder`                                                                                                           |
| A dated post and its feed                    | `entry`                                       | Plain HTML with `class="ui-entry"`; `rss` from `@risinghq/ui/feed`                                                                               |
| A price or count that rolls to a new value   | `number-roll`                                 | `NumberRoll` from `/motifs`                                                                                                                      |
| An icon or label that turns into another     | `swap`                                        | `Swap`, `SwapItem` from `/feedback`                                                                                                              |
| A success or a refusal answered with motion  | `burst`, `success-check`                      | `Burst`, `shake`, `SuccessCheck` from `/feedback`                                                                                                |
| Work still running, an answer arriving       | `shimmer`, `stream-text`                      | `Shimmer`, `StreamText` from `/feedback`                                                                                                         |
| A caption that changes with its scene        | `scramble-text`                               | `ScrambleText` from `/motifs`; `scramble` from `@risinghq/ui/scramble`                                                                           |
| A hero that plays in on load                 | `motion`                                      | `data-enter`, `data-stagger`, `--enter-delay`, `data-intro`; `film` for a scripted scene                                                         |
| A scripted product scene that plays itself   | `film`                                        | `film` from `@risinghq/ui/film`; `loop: true` for a panel that repeats                                                                           |
| A move with three or more moments            | `keyframes`                                   | `playKeyframes`, `keyframes` from `@risinghq/ui/keyframes`                                                                                       |
| Items that enter, leave or reorder           | `motion-list`                                 | `MotionList` from `/feedback`; `listMotion` from `@risinghq/ui/flip`                                                                             |
| A conversation with an agent                 | `chat`                                        | `Chat`, `Message`, `ChatNote`, `TypingIndicator`, `Reasoning`, `ToolCall` from `/chat`                                                           |
| A message field, reactions on a message      | `composer`, `reactions`                       | `Composer`, `Reactions` from `/chat`                                                                                                             |
| Tools that open into a field to reply from   | `reply-bar`                                   | `ReplyBar` from `/reply-bar`                                                                                                                     |
| A region that scrolls                        | `scroll-area`                                 | `ScrollArea` from `/scroll-area`                                                                                                                 |
| The reader's theme                           | `theme-select`                                | `ThemeSelect` from `/prefs`                                                                                                                      |

Facts the props do not show:

- Dates are `YYYY-MM-DD` strings. `todayDate`, `addDays`, `daysBetween`,
  `startOfMonth` and the rest come from `@ui-sdk/<fw>/date`; write no date
  arithmetic. Fields and calendars print in the language of `<html lang>`.
- The parts say "Close", "Next" and "1–10 of 12" in English. In another language
  wrap the app once in `WordsProvider` from `/words`, with `SPANISH` from
  `@risinghq/ui/words/es` or your own list. Do not pass the labels part by part.
- `Flow` with no children draws the canvas and its tools. To let the reader add
  a node, give it `<FlowCanvas />` and `<FlowTools>` with `<FlowAdd />` inside.
  Leave `x` and `y` out of new nodes: a narrow canvas then runs the flow down.
  Arrows move between nodes, C then an arrow and Enter connects two, and Alt
  with an arrow moves one.
- `MapView` needs `bun add maplibre-gl`, and loads it when the map is near. A
  function child draws the whole popup, `label` and `detail` included.
- `DataTable` shows 10 rows a page; `pageSize` changes it. A row that opens a
  page takes `rowHref`, one that opens a drawer takes `onRowOpen`; put no click
  handler on a row.
- An action inside a sentence, such as "Resend the code", is a `TextButton` from
  `/button`.
- Draw no icon path by hand: `bun add lucide` and pass its icon to `Icon`, as
  `<Icon icon={Download} />`. A brand logo is the exception. An icon alone in a
  button needs the button's `aria-label`.

Complete when a `<Button data-variant="primary">` renders in the accent colour.

## App frame

`@risinghq/ui/solid/shell` and `/react/shell` hold the frame of an app. Write no
header, sidebar or mobile menu by hand.

```tsx
<AppShell frame="viewport">
  <SkipLink />
  <Sidebar>
    <SidebarSection title="Work">
      <SidebarLink href="/" icon={<Icon icon={House} />} current>
        Overview
      </SidebarLink>
    </SidebarSection>
  </Sidebar>
  <Main>
    <Topbar>
      <SchemeToggle />
    </Topbar>
    <Dashboard title="Overview">...</Dashboard>
  </Main>
</AppShell>
```

`frame="viewport"` keeps the frame still and scrolls the main column. `Topbar`
brings the button that opens the sidebar on a small screen. `TabBar` with
`TabBarLink`, last inside `AppShell`, puts the main places at the bottom of a
phone. `Panel` is a side column. `Panel foldable` folds away under 64rem, and a
`PanelButton` in the `Topbar` opens and closes it. `SchemeToggle` comes from
`/prefs`. A site for readers uses `Site`, `SiteHeader` and `SiteFooter` instead.

Complete when the sidebar opens from the top bar at 390px wide.

## Blocks

Build a screen from blocks before you lay out parts by hand.
`@risinghq/ui/solid/blocks` and `/react/blocks` export `Dashboard`,
`SettingsPage` with `SettingsSection` and `SettingsRow`, and `ListDetail` for an
app's main column, and `Hero`, `LogoRow`, `Features`, `Steps`, `Testimonials`,
`Pricing`, `FAQ` and `CallToAction` for a landing page, which ends in
`SiteFooter` from `/shell`. Each block takes data and copy as props. `Hero`
takes `layout` (`stack`, `split`, `cover`) and `Features` takes `layout="rows"`,
so pages of one brand can take different shapes. A landing block is a whole
section with its own `.ui-page` column and section padding: place it at the top
level of `<main>`, not inside another `.ui-page` or section.

```tsx
import { Dashboard } from "@risinghq/ui/solid/blocks";

<Dashboard title="Overview" stats={[{ label: "Revenue", value: "$48,200" }]}>
  <Card>...</Card>
</Dashboard>;
```

Complete when the page renders with no CSS of its own beyond its copy.

## Motion

The theme animates by attribute, with no script. `data-enter` moves an element
in when it renders or opens and out when it closes; `data-stagger` does it for
each child in turn; `data-reveal` plays as the element scrolls into view. Each
takes `rise`, `scale` or `blur`, or none for a fade. Tune them with
`--enter-duration`, `--enter-distance`, `--enter-scale`, `--enter-blur`,
`--stagger` and `--reveal-range`. Same-document view transitions take the theme
timing. All of it stops under reduced motion or `data-motion="off"`.

A page where something moves by itself for more than five seconds, such as a
marquee or a canvas effect, has a `MotionToggle` from `/prefs` in its header or
footer. Write your own repeating animation under
`:root:not([data-motion="off"])`, so the toggle stops it.

A component's own motion is tuned with its tokens, set on the component or on
anything around it: `--card-fan-duration`, `--page-turn-ease`,
`--run-card-open-duration` and the rest are in the table on its page. Curves are
tokens too: `--ease-out`, `--ease-smooth`, `--ease-spring`, `--ease-bouncy`, and
the keyframe presets `--ease-easy`, `--ease-easy-in`, `--ease-easy-out`,
`--ease-overshoot`, `--ease-anticipate` and `--ease-hold`.

For a transition of your own, take a duration and its curve together, by what
moves: `transition: translate var(--motion-land)`. The names are
`--motion-feedback` (hover, press, colour), `--motion-enter`, `--motion-leave`,
`--motion-move` (changes place), `--motion-slide` (a sheet), `--motion-land` (a
card dropped) and `--motion-pop` (a small reward). Never put a spring on opacity
or a colour. `spring({ duration, bounce })` from `@risinghq/ui/spring` makes any
other spring.

A hero that plays in on load sequences its parts with `--enter-delay`: the
heading words through `data-stagger` on spans, then the actions, then the
picture. Delays count from load, not from a parent's entrance. Put `data-intro`
on the hero and `intro: true` in the build plugin, and the intro plays on the
first visit to the page in a session only. A scripted scene over the picture,
such as an agent typing into a field, is a `film` or a `Composer`, not
hand-written keyframes. Below the fold, add `data-onview` beside `data-enter` or
`data-stagger` and `onView: true` in the build plugin, so the entrance plays
when it scrolls in. `Flock` flies a glyph in from a side this way.

Complete when a `<dialog data-enter="scale">` scales in on open.

## Scroll

`data-scrollbar="thin" | "none" | "auto"` sets a scroller's bar; the theme
colours every bar with `--scrollbar-thumb`. `data-sticky` on a wrapper pins its
child to the top of the scroller, offset by `--sticky-top`, and shadows it while
stuck. `<div data-slot="scroll-progress" aria-hidden="true">` fills as the page
scrolls, or its nearest scroller with `data-scroll="nearest"`. For a bounded
region with fading edges use the `ScrollArea`, sized by `--scroll-area-height`;
for slides use `Carousel`, or `FadeCarousel` to crossfade. `data-bleed` on
`CarouselRoot` runs the slides to the screen edge from the `.ui-page` column.
For a row that slides in a loop use `Marquee`, or `MeasuredMarquee` when the
items may not fill the row or the speed must be in pixels per second.

Complete when a `ScrollArea` with more content than its height fades its bottom
edge.

## Use

Every prop named after a scene option sets that option; every other prop goes to
the `<canvas>`. Size the canvas with CSS; the scene sizes its backing store to
the box, capped by `maxWidth`. Give it an `aria-label`.

```tsx
import { Fluid } from "@risinghq/ui/solid/fluid";

<Fluid phrase="Hello" wave={0.41} class="hero" aria-label="A fluid gradient" />;
```

```tsx
import { Ascii } from "@risinghq/ui/solid/ascii";

<Ascii source="/hand.mp4" cols={60} aria-label="A hand drawn in glyphs" />;
```

`Shot` is a `<div>`, not a canvas: it films its children, laid out at a fixed
size such as 1440 by 900. Size the frame with CSS.

```tsx
import { Shot } from "@risinghq/ui/solid/shot";

<Shot aperture={28} class="hero" role="img" aria-label="Our dashboard">
  <Dashboard style={{ width: "1440px", height: "900px" }} />
</Shot>;
```

React imports from `@risinghq/ui/react/<scene>` and takes `className`. Vue
imports from `@risinghq/ui/vue/<scene>`. Its children are the default slot, and
a named slot fills the prop of its name (`<template #actions>`). `v-model` binds
a field's value and `v-model:open` a dialog's state. Svelte 5 imports from
`@risinghq/ui/svelte/<scene>`. A prop that takes markup is a snippet
(`{#snippet actions()}` inside the tag), and `bind:value` and `bind:open` follow
the part. For a list made from data, `fill` from `@risinghq/ui/svelte/fill`
gives a snippet its values: `content: fill(card, notice)`.

A canvas effect of your own is a scene: `defineScene` from `@risinghq/ui`
describes its options and draw, and `sceneComponent` from `@risinghq/ui/solid`,
`/react`, `/vue` or `/svelte` turns it into a component with the same sizing,
visibility pause and reduced-motion handling as the built-in ones.

## Options

`fluid`: `phrase` (typed text), `wave` (ripple height 0..1), `ior` (1..2),
`pointer` (ripple follows the pointer), `colors` (four gradient colours), `ink`
(text colour), `stage` (`"final"` or an earlier step for a breakdown).

`ascii`: `source` (a URL or an `AsciiSource`), `cols` (grid columns), `glyphs`
(one per band, darkest first; its length sets the band count), `rim`, `reveal`,
`pointer`, `ink` (glyph colour), `rimShades` (three, outermost first),
`background` (behind the breakdown stages), `stage` and `band` (for a
breakdown).

`glyphs`: `field` (`dunes`, `flame`, `embers`, `cloud`, `contour`, `waves`,
`burst`, or a function of x, y, time and aspect that returns 0..1), `ramp`
(characters from empty to full), `size` (cell px), `seed`, `fps`, `speed`,
`ink`. It is decoration with no pointer use; set its colour with `--glyph-color`
and fade its edges with a `mask-image`.

A colour option takes any CSS colour, so `colors={["var(--accent-3)", ...]}`
follows the theme: a new `--hue` on `<html>` or a scheme change redraws the
scene.

`dither`: `source` (a URL or a `Source`; none draws a drifting field), `pattern`
(`"bayer-2"`, `"bayer-4"`, `"bayer-8"` or `"noise"`), `cell` (CSS px), `levels`
(tones, 2 is one bit), `contrast`, `exposure` (-1..1), `ink`, `paper`, `pointer`
(lights the cells near it), `speed` (field drift, 0 holds), `stage` (`"final"`
or `tone`, `pixelate`, `quantize`).

`engraving`: `solids` (distance functions inside the cube -1..1, negative
inside; the default is `coin`), `progress` (0 first solid, 1 last; null follows
`--scrub` from a `data-scrub` ancestor), `cuts`, `turn`, `sweep`, `tilt` and
`roll` (turns), `spin` (turns a minute), `line` (CSS px), `ink`, `paper` (the
colour under the canvas; it hides the far lines).

`shot`: `shots` (poses: `at` point held at centre, `tilt` X/Y/Z degrees, `zoom`
where 1 fits the width, `focus` 0..1 across the frame), `hold` (seconds per
shot), `speed` (drift px/s), `heading` (degrees), `aperture` (blur, 0 is off),
`perspective` (px), `stage` (`"final"` or `flat`, `tilt`, `drift`).

An ASCII image or video must show the subject on a plain backdrop that reaches
most of every edge; the scene keys that backdrop out. For a camera or a busy
backdrop, build an `AsciiSource` whose frames carry a `matte`. Several ascii or
dither canvases on one `videoSource(url)` or `imageSource(img)` share one
decode.

## Check the page

Run `bunx ui look <built file or URL>` after each build, with `--site` for a
page people visit. It needs `playwright`. It opens the page on a phone and a
desk and lists small or faint text, text that collides with text, a line, an
edge or a button, text in a typeface that never loaded, capital labels, sideways
scroll, a button too short for a thumb, a table a phone cuts off, a drawing
shrunk until its labels cannot be read, a missing or bare main picture, em
dashes, sections that all have the same shape, headings just out of line, and a
wide page with an empty right half. It also scrolls, points and tabs through the
page, and lists what stays hidden, moves on hover or loses the focus ring. After
a redesign, add `--before <the earlier build>` to name the links, fields and
buttons that got lost. Put it in the project's `check` script. The page is done
when the command exits 0 and its four pictures look right to you.

## Runtime behaviour

- A scene draws only while its canvas is on screen and visible.
- Under `prefers-reduced-motion: reduce`, or with `data-motion="off"` on
  `<html>`, it draws one still frame.
- `data-shot-state` on a shot's frame reads `running`, `paused` or `still`.
- `data-scene-state` on the canvas reads `running`, `paused`, `still` or
  `unsupported`. Style a fallback on `unsupported`.
- Fluid scenes share one WebGL2 context per page, so many are cheap.
- On the server each component renders a bare `<canvas data-scene>`.

## Updating

`bun.lock` pins the version. `bun update @risinghq/ui` moves to the latest
release in the `package.json` range.
