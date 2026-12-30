// The parts a marketing section is made of, styled by the theme's blocks.css.
// Each part reads its own tokens, so a site changes a look by setting tokens
// on a parent, and builds a section the blocks do not cover from the parts.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import type { ComponentProps } from "react";

export type SectionProps = ComponentProps<"section"> & {
  /** The width of the page column inside the section. */
  width?: "narrow" | "wide";
};

/** A page section: vertical rhythm outside, the page column inside. */
export function Section({ width, children, ...rest }: SectionProps) {
  return (
    <section {...rest} data-slot="section">
      <div className="ui-page" data-width={width}>
        {children}
      </div>
    </section>
  );
}

export type CopyProps = ComponentProps<"div"> & {
  align?: "start" | "center";
};

/** The text column of a section: eyebrow, heading, lead and actions. */
export function Copy({ align, ...rest }: CopyProps) {
  return (
    <div
      {...rest}
      data-slot="copy"
      data-align={align === "center" ? "center" : undefined}
    />
  );
}

/** A short line above a heading: a release, a category. */
export function Eyebrow(props: ComponentProps<"p">) {
  return <p {...props} data-slot="eyebrow" />;
}

export type HeadingProps = ComponentProps<"h2"> & {
  level?: 1 | 2 | 3;
  /** The type scale; by default display for h1, section for h2, item for h3. */
  size?: "display" | "section" | "item";
};

const sizes = { 1: "display", 2: "section", 3: "item" } as const;

export function Heading({ level = 2, size, ...rest }: HeadingProps) {
  const H = `h${level}` as const;
  return <H {...rest} data-slot="heading" data-size={size ?? sizes[level]} />;
}

/** The sentence under a heading that says what the section offers. */
export function Lead(props: ComponentProps<"p">) {
  return <p {...props} data-slot="lead" />;
}

/** Buttons or links, the primary one first. */
export function Actions(props: ComponentProps<"div">) {
  return <div {...props} data-slot="actions" />;
}

/** A framed screenshot, video or illustration. */
export function Media(props: ComponentProps<"div">) {
  return <div {...props} data-slot="media" />;
}

export type PairProps = ComponentProps<"div"> & {
  /** Puts the second child first on a wide row; stacked, source order holds. */
  flip?: boolean;
};

/** Two children side by side that stack when the row is narrower than
    --pair-wrap. */
export function Pair({ flip, ...rest }: PairProps) {
  return <div {...rest} data-slot="pair" data-flip={flip ? "" : undefined} />;
}
