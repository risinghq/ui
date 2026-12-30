# ui

A theme, styled components, layouts, motion and canvas effects for Solid, React,
Vue and Svelte, so a new risinghq project starts with a finished interface. The
effects share one runtime that pauses them off screen, holds a still frame under
reduced motion and shares one WebGL2 context per page. The site at
[ui.rising.sh](https://ui.rising.sh) runs each piece live.

```sh
bun add @risinghq/ui
```

The package brings no dependencies of its own. A project adds what its imports
use: the framework, `@ui-sdk/core` with the framework's `@ui-sdk` adapter for
components, and the font packages its theme files import. The example below
needs:

```sh
bun add react react-dom @ui-sdk/core @ui-sdk/react \
  @fontsource-variable/geist @fontsource-variable/geist-mono
```

```css
@import "@risinghq/ui/theme.css";
@import "@risinghq/ui/theme/fonts.css";
```

```tsx
import { Fluid } from "@risinghq/ui/react/fluid";

<Fluid phrase="Hello" wave={0.41} aria-label="A fluid gradient" />;
```

The components and theme ship as TypeScript and CSS source; the project's Vite,
Astro or Bun build compiles them. The Vite plugin at `@risinghq/ui/vite` and the
Astro integration at `@risinghq/ui/astro` ship as JavaScript.

The package brings its own guide for a coding agent, at
`node_modules/@risinghq/ui/skills/risinghq-ui/SKILL.md`. Name that file in the
project's `AGENTS.md`.

## Features

- **Theme.** Colour roles for light and dark, a type scale, 4 px spacing,
  control heights, radius, shadow, focus and motion tokens, base element styles
  and layout classes. Four named themes set with `data-theme`: `console` for
  product apps, `ledger` for data, `stage` for marketing and `arcade` for
  playful products. Two size contexts: `site` for pages people read and `app`
  for screens people work in, set with `data-context`.
  `@risinghq/ui/theme/tailwind.css` maps the tokens to Tailwind v4 utilities.
  The `@risinghq/ui/vite` plugin, the `@risinghq/ui/astro` integration or the
  `@risinghq/ui/build` lightningcss visitor fixes the theme and context at build
  time and drops the CSS an app never uses. The first two then inline the tokens
  nothing overrides and warn when a text colour falls below WCAG AA contrast.
- **Components.** Each one imports the sheet that paints it, so an app ships the
  CSS of the parts it renders. The sheets target `data-slot` attributes, which
  every framework renders the same way. `@risinghq/ui/theme/components.css`
  lists them all, for a page written by hand.
- **Layouts and shells.** The site and app shells, page and section headers,
  columns, split, bento and card grids. `@risinghq/ui/solid/shell`, `/layout`
  and `/elements` render them as Solid components, and `/docs` builds a
  documentation site with search and look controls, as ui.rising.sh does.
- **Blocks.** Whole page sections that take data and copy: a dashboard, settings
  page, list and detail, and a landing page's hero, logo row, features, pricing
  and FAQ. `@risinghq/ui/solid/blocks` renders them.
- **Motion.** `data-enter`, `data-stagger` and `data-reveal` animate elements by
  attribute, and `web-types.json` tells an editor the values each one takes;
  `data-scrollbar`, `data-sticky` and `scroll-progress` style scrolling. Nothing
  moves under reduced motion or `data-motion="off"`.
- **Effects.** [Fluid](https://ui.rising.sh/effects/fluid/),
  [ASCII](https://ui.rising.sh/effects/ascii/),
  [Dither](https://ui.rising.sh/effects/dither/),
  [Engraving](https://ui.rising.sh/effects/engraving/) and
  [Shot](https://ui.rising.sh/effects/shot/), each a scene at
  `@risinghq/ui/<effect>` and a component at
  `@risinghq/ui/<framework>/<effect>`. Fluid, ASCII and Shot follow breakdowns
  by [easebysrish](https://www.instagram.com/easebysrish/).
- **Checks.** `ui look` opens a built page on a phone and a desk, takes its
  pictures and fails on the defects a script can see
  ([Check a page](https://ui.rising.sh/check/)).
- **Adoption.** `ui migrate` renames a project's tokens to the kit's names, and
  `ui diff` compares its pages before and after at zero pixel tolerance
  ([Adopt](https://ui.rising.sh/adopt/)).

[Installation](https://ui.rising.sh/installation/) lists every import path.
[Architecture](docs/architecture.md) maps the source and the scene runtime.
[Development](docs/development.md) has the commands.
