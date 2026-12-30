// The parts a marketing section is made of, styled by the theme's blocks.css.
// Each part reads its own tokens, so a site changes a look by setting tokens
// on a parent, and builds a section the blocks do not cover from the parts.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import { h } from "vue";

import { component, slotted, type Attrs } from "./component.ts";

export type SectionProps = Attrs & {
  /** The width of the page column inside the section. */
  width?: "narrow" | "wide";
};

/** A page section: vertical rhythm outside, the page column inside. */
export const Section = component<SectionProps>(
  ({ width, ...rest }, { slots }) =>
    h("section", { ...rest, "data-slot": "section" }, [
      h("div", { class: "ui-page", "data-width": width }, slots.default?.()),
    ]),
);

export type CopyProps = Attrs & { align?: "start" | "center" };

/** The text column of a section: eyebrow, heading, lead and actions. */
export const Copy = component<CopyProps>(({ align, ...rest }, { slots }) =>
  h(
    "div",
    {
      ...rest,
      "data-slot": "copy",
      "data-align": align === "center" ? "center" : undefined,
    },
    slots.default?.(),
  ),
);

/** A short line above a heading: a release, a category. */
export const Eyebrow = slotted("p", "eyebrow");

export type HeadingProps = Attrs & {
  level?: 1 | 2 | 3;
  /** The type scale; by default display for h1, section for h2, item for h3. */
  size?: "display" | "section" | "item";
};

const sizes = { 1: "display", 2: "section", 3: "item" } as const;

export const Heading = component<HeadingProps>(
  ({ level = 2, size = sizes[level], ...rest }, { slots }) =>
    h(
      `h${level}`,
      { ...rest, "data-slot": "heading", "data-size": size },
      slots.default?.(),
    ),
);

/** The sentence under a heading that says what the section offers. */
export const Lead = slotted("p", "lead");

/** Buttons or links, the primary one first. */
export const Actions = slotted("div", "actions");

/** A framed screenshot, video or illustration. */
export const Media = slotted("div", "media");

export type PairProps = Attrs & {
  /** Puts the second child first on a wide row; stacked, source order holds. */
  flip?: boolean;
};

/** Two children side by side that stack when the row is narrower than
 * --pair-wrap. */
export const Pair = component<PairProps>(
  ({ flip, ...rest }, { slots }) =>
    h(
      "div",
      { ...rest, "data-slot": "pair", "data-flip": flip ? "" : undefined },
      slots.default?.(),
    ),
  ["flip"],
);
