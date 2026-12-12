---
name: risinghq-ui
description:
  Add a risinghq/ui effect (fluid gradient, ASCII glyphs, dithered picture,
  cinematic shot of live markup) to a React, Solid, Svelte or Vue project from
  the ui.rising.sh registry, and set its options; or give a site the shared
  risinghq theme (Geist type, colour roles, spacing tokens, enter, stagger and
  scroll-reveal motion) and the styles for the @ui-sdk components. Use when a
  project wants one of the effects on ui.rising.sh or the risinghq look.
---

# risinghq/ui effects

A scene draws into a canvas; a shot films the markup inside it. The project
copies its source from the registry and owns it: edit the copied files, do not
wrap them.

## Install

The project needs a `components.json` whose `aliases.lib` names its lib folder,
and a path alias for it in `tsconfig.json`. Then add one item per effect and
framework:

```sh
bunx shadcn@latest add https://ui.rising.sh/r/<effect>-<framework>.json
```

Effects: `fluid`, `ascii`, `dither`, `shot`. Frameworks: `react`, `solid`,
`svelte`, `vue`. `https://ui.rising.sh/r/registry.json` lists every item.

The item brings the runtime and the adapter it needs. Files land under the lib
alias:

```
lib/risinghq/            runtime: mount, scene, clock, motion, presence, paint, source, gl
lib/risinghq/<effect>/   the effect
lib/risinghq/<fw>/       the adapter and one component per effect
```

Complete when the import below typechecks and the page shows the canvas.

## Theme

`bunx shadcn@latest add https://ui.rising.sh/r/theme.json` copies the theme to
`lib/risinghq/theme/`. Import it once, first in the global stylesheet:
`index.css` for plain CSS, or `tailwind.css` in place of `@import "tailwindcss"`
for Tailwind v4. For the default Geist type, also add
`https://ui.rising.sh/r/fonts.json` and import `fonts.css`. A site with its own
type loads its fonts and sets `--font-body`, `--font-display` and `--font-mono`.

A named theme sets the whole look: `data-theme="dusk"` (dark, Inter), `ember`
(warm, pill controls), `editorial` (serif body), `sage`, `oat` or `cobalt`, on
`<html>` or on any element. Add `https://ui.rising.sh/r/theme-fonts.json` for
their faces. A site with no build step links `https://ui.rising.sh/theme.css`
and `https://ui.rising.sh/fonts.css` instead of copying files.

Set `--hue` (0 to 360) on `:root` to tint the palette, and `--accent-hue` for a
second colour. Colours follow `color-scheme`; a dark-only site sets
`:root { color-scheme: dark }`. Style with the roles (`--surface`,
`--surface-raised`, `--fg`, `--fg-muted`, `--border`, `--accent`,
`--on-accent`), the `--space-*` and `--text-*` scales and `--radius-*`, not raw
values. The base styles zero every margin, so space blocks with `gap`, a margin
from the scale, or the layout classes:

- `.site` on `<body>` with `.site-header`, `<main>` and `.site-footer`.
- `.page`: the centred column; `data-width="narrow"` or `"wide"`.
- `.section`: a block spaced by `--section-gap`.
- `.stack` (`--stack-gap`), `.cluster` (`--cluster-gap`), `.auto-grid`
  (`--grid-min`, `--grid-gap`).
- `.lead` for a summary paragraph and `.prose` around rendered markdown.

Complete when the page renders in its fonts and a token such as `var(--fg)`
resolves in devtools.

## Components

`bunx shadcn@latest add https://ui.rising.sh/r/components.json` adds
`lib/risinghq/theme/components.css`, which styles the headless `@ui-sdk`
components (`@ui-sdk/react`, `/solid`, `/svelte` or `/vue`). Import it right
after the theme. Use the components unstyled and set variants as attributes:
`data-variant="primary" | "ghost" | "danger"` and `data-size="sm" | "lg"` on a
button or trigger. A checkbox, radio or select indicator left empty gets a drawn
mark; one with an icon shows the icon.

Complete when a `<Button data-variant="primary">` renders in the accent colour.

## Motion

The theme animates by attribute, with no script. `data-enter` moves an element
in when it renders or opens and out when it closes; `data-stagger` does it for
each child in turn; `data-reveal` plays as the element scrolls into view. Each
takes `rise`, `scale` or `blur`, or none for a fade. Tune them with
`--enter-duration`, `--enter-distance`, `--enter-scale`, `--enter-blur`,
`--stagger` and `--reveal-range`. Same-document view transitions take the theme
timing. All of it stops under reduced motion or `data-motion="off"`.

Complete when a `<dialog data-enter="scale">` scales in on open.

## Scroll

`data-scrollbar="thin" | "none" | "auto"` sets a scroller's bar; the theme
colours every bar with `--scrollbar-thumb`. `data-sticky` on a wrapper pins its
child to the top of the scroller, offset by `--sticky-top`, and shadows it while
stuck. `<div data-slot="scroll-progress" aria-hidden="true">` fills as the page
scrolls, or its nearest scroller with `data-scroll="nearest"`. For a bounded
region with fading edges use the `@ui-sdk` `ScrollArea`, sized by
`--scroll-area-height`; for slides use `Carousel`. `components.css` paints both.

Complete when a `ScrollArea` with more content than its height fades its bottom
edge.

## Use

Every prop named after a scene option sets that option; every other prop goes to
the `<canvas>`. Size the canvas with CSS; the scene sizes its backing store to
the box, capped by `maxWidth`. Give it an `aria-label`.

```tsx
import { Fluid } from "@/lib/risinghq/react/fluid";

<Fluid
  phrase="Hello"
  wave={0.41}
  className="hero"
  aria-label="A fluid gradient"
/>;
```

```tsx
import { Ascii } from "@/lib/risinghq/react/ascii";

<Ascii source="/hand.mp4" cols={60} aria-label="A hand drawn in glyphs" />;
```

`Shot` is a `<div>`, not a canvas: it films its children, laid out at a fixed
size such as 1440 by 900. Size the frame with CSS.

```tsx
import { Shot } from "@/lib/risinghq/react/shot";

<Shot aperture={28} className="hero" role="img" aria-label="Our dashboard">
  <Dashboard style={{ width: 1440, height: 900 }} />
</Shot>;
```

Solid takes `class`. Svelte imports from `lib/risinghq/svelte/<scene>` and binds
the element with `bind:canvas`. Vue passes options as props.

## Options

`fluid`: `phrase` (typed text), `wave` (ripple height 0..1), `ior` (1..2),
`pointer` (ripple follows the pointer), `colors` (four gradient colours), `ink`
(text colour), `stage` (`"final"` or an earlier step for a breakdown).

`ascii`: `source` (a URL or an `AsciiSource`), `cols` (grid columns), `glyphs`
(one per band, darkest first; its length sets the band count), `rim`, `reveal`,
`pointer`, `ink` (glyph colour), `rimShades` (three, outermost first),
`background` (behind the breakdown stages), `stage` and `band` (for a
breakdown).

A colour option takes any CSS colour, so `colors={["var(--accent-3)", ...]}`
follows the theme: a new `--hue` on `<html>` or a scheme change redraws the
scene.

`dither`: `source` (a URL or a `Source`; none draws a drifting field), `pattern`
(`"bayer-2"`, `"bayer-4"`, `"bayer-8"` or `"noise"`), `cell` (CSS px), `levels`
(tones, 2 is one bit), `contrast`, `exposure` (-1..1), `ink`, `paper`, `pointer`
(lights the cells near it), `speed` (field drift, 0 holds), `stage` (`"final"`
or `tone`, `pixelate`, `quantize`).

`shot`: `shots` (poses: `at` point held at centre, `tilt` X/Y/Z degrees, `zoom`
where 1 fits the width, `focus` 0..1 across the frame), `hold` (seconds per
shot), `speed` (drift px/s), `heading` (degrees), `aperture` (blur, 0 is off),
`perspective` (px), `stage` (`"final"` or `flat`, `tilt`, `drift`).

An ASCII image or video must show the subject on a plain backdrop that reaches
most of every edge; the scene keys that backdrop out. For a camera or a busy
backdrop, build an `AsciiSource` whose frames carry a `matte`. Several ascii or
dither canvases on one `videoSource(url)` or `imageSource(img)` share one
decode.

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

Re-running `shadcn add` asks before it overwrites each changed file, and `-o`
overwrites without asking. Read what would change first:

```sh
bunx shadcn@latest add https://ui.rising.sh/r/<item>.json --diff <file>
```
