# ui

Web effects, a theme and motion for React, Solid, Svelte and Vue, with one
runtime that pauses them off screen, holds a still frame under reduced motion
and shares one WebGL2 context per page. The site at
[ui.rising.sh](https://ui.rising.sh) runs each effect live and walks through how
it is made, after breakdowns by
[easebysrish](https://www.instagram.com/easebysrish/).

A project copies a scene's source from the registry at ui.rising.sh/r and owns
it from then on:

```sh
bunx shadcn@latest add https://ui.rising.sh/r/fluid-react.json
```

The files land under the `lib` alias of the project's `components.json`, in
`risinghq/`:

```tsx
import { Fluid } from "@/lib/risinghq/react/fluid";

<Fluid
  phrase="Hello"
  wave={0.41}
  className="hero"
  aria-label="A fluid gradient"
/>;
```

## Theme

The `theme` item is the shared look of every risinghq site: colour roles for
light and dark on neutral greys with a near-black primary, a type scale, 4 px
spacing, compact control heights, page widths, radius, shadow, focus ring and
motion tokens, base element styles, and layout classes: `.site`, `.page`,
`.section`, `.stack`, `.cluster`, `.auto-grid`, `.lead` and `.prose` for article
typography. A Tailwind v4 site imports its `tailwind.css` in place of
`tailwindcss` and gets utilities such as `bg-surface`, `text-fg-muted` and `p-4`
on the same tokens.

Six named themes ship with it: `dusk`, `ember`, `editorial`, `sage`, `oat` and
`cobalt`. Set `data-theme` on `<html>`, or on any element to theme its subtree,
and add the `theme-fonts` item for their faces. The kit's component page
previews each with `?theme=NAME`.

A site that installs nothing links the hosted stylesheets instead:

```html
<link rel="stylesheet" href="https://ui.rising.sh/fonts.css" />
<link rel="stylesheet" href="https://ui.rising.sh/theme.css" />
```

```sh
bunx shadcn@latest add https://ui.rising.sh/r/theme.json https://ui.rising.sh/r/fonts.json
```

```css
@import "./lib/risinghq/theme/index.css";
@import "./lib/risinghq/theme/fonts.css";

:root {
  --accent-hue: 150;
}
```

`--accent-hue` colours links, focus and accent fills. The greys stay neutral
until a site sets `--tint` above 0, which tints them toward `--hue`.

Sizes come in two contexts. `site`, the default, suits pages people read: fluid
headings, a 16 px body, roomy controls and a centred page. `app` suits screens
people work in: a 14 px body, fixed headings, compact controls and a page as
wide as the window. Set it on `<html>` for a whole app, or on one subtree, such
as a dashboard inside a marketing site:

```html
<html data-context="app">
```

`data-context="site"` returns to the default inside an app subtree. The
[architecture](docs/architecture.md#the-site) shows the `.app` shell for a docs
or dashboard layout. The size select in the header of
[ui.rising.sh](https://ui.rising.sh/) switches between the two.

The `fonts` item adds Geist and Geist Mono, the default type. A site with its
own type skips it, loads its fonts, and sets `--font-body`, `--font-display` and
`--font-mono`.

The `components` item styles the headless
[@ui-sdk](https://github.com/vercel-labs/ui) components with the same tokens:
buttons, fields, checkbox, radio, switch, tabs, accordion, dialog, popover,
menu, select, tooltip and toast. One stylesheet serves React, Solid, Svelte and
Vue, because it targets the `data-slot` attributes every adapter renders. The
[Components](https://ui.rising.sh/components/) page shows them.

```sh
bunx shadcn@latest add https://ui.rising.sh/r/components.json
```

```css
@import "./lib/risinghq/theme/index.css";
@import "./lib/risinghq/theme/components.css";
```

The theme also animates elements by attribute. `data-enter` moves an element in
when it renders or opens and out when it closes, `data-stagger` does it for each
child in turn, and `data-reveal` plays as it scrolls into view. Each takes
`rise`, `scale` or `blur`, or none for a fade:

```html
<dialog data-enter="scale">...</dialog>
<ul data-stagger="rise">
  ...
</ul>
```

Nothing moves under reduced motion or with `data-motion="off"` on `<html>`.

Scrolling takes attributes too. `data-scrollbar="thin"` or `"none"` sets a
scroller's bar, in the theme's colours. `data-sticky` pins a block to the top of
its scroller and shadows it while stuck. `data-slot="scroll-progress"` is a bar
that fills as the page scrolls. `components.css` paints the `@ui-sdk` scroll
area, whose edges fade while content lies past them, and carousel.

## Effects

[Fluid background](https://ui.rising.sh/fluid/), after
[this post](https://www.instagram.com/p/DdLVe8jBqQm/), is one WebGL2 shader: a
four-colour gradient, twisted by domain warping, under typed text, seen through
a ripple that follows the caret and refracts and lights what lies below. It
ships as the `fluid` scene and a `<Fluid>` component in each framework:
[React](https://ui.rising.sh/react/), [Solid](https://ui.rising.sh/solid/),
[Svelte](https://ui.rising.sh/svelte/) and [Vue](https://ui.rising.sh/vue/).

[ASCII](https://ui.rising.sh/hand/), after
[this post](https://www.instagram.com/p/DdcO6OMzC2E/), turns a video, an image
or a camera into glyphs with Canvas 2D: remove the background, cut four
brightness bands, give each band a glyph, mask each glyph tile with its band,
and stack the tiles. It ships as the `ascii` scene and an `<Ascii>` component in
each framework.

[Cinematic dashboard](https://ui.rising.sh/shot/), after
[this post](https://www.instagram.com/p/Dc5m7T5FKJm/), films live markup like a
camera: CSS 3D tilts it, it drifts at one speed through cuts between shots, and
masked backdrop blurs give it a shallow depth of field. It ships as `shot` and a
`<Shot>` component in each framework, which wraps the markup it films.

[Dither](https://ui.rising.sh/motion/dither/) draws a video, an image or a
drifting field in a few tones through an ordered Bayer or noise threshold, in
ink and paper colours that follow the theme. It ships as the `dither` scene and
a `<Dither>` component in each framework.

Each effect's page under [Motion](https://ui.rising.sh/motion/) runs it beside
controls for its options and the code those options produce in each framework.

The registry has the theme and one item per effect and framework, `fluid-react`
to `shot-vue`; [registry.json](https://ui.rising.sh/r/registry.json) lists them.
The [risinghq-ui skill](skills/risinghq-ui/SKILL.md) teaches an agent to install
and use them.

[Architecture](docs/architecture.md) maps the packages, the scene runtime, the
registry and the site. [Development](docs/development.md) has the commands.
