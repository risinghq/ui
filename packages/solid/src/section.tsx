// The parts a marketing section is made of, styled by the theme's blocks.css.
// Each part reads its own tokens, so a site changes a look by setting tokens
// on a parent, and builds a section the blocks do not cover from the parts.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import { Dynamic, type JSX } from "@solidjs/web";
import { omit } from "solid-js";

type Attrs<E> = JSX.HTMLAttributes<E>;

export type SectionProps = Attrs<HTMLElement> & {
  /** The width of the page column inside the section. */
  width?: "narrow" | "wide";
};

/** A page section: vertical rhythm outside, the page column inside. */
export function Section(props: SectionProps) {
  const rest = omit(props, "width", "children");
  return (
    <section {...rest} data-slot="section">
      <div class="ui-page" data-width={props.width}>
        {props.children}
      </div>
    </section>
  );
}

export type CopyProps = Attrs<HTMLDivElement> & {
  align?: "start" | "center";
};

/** The text column of a section: eyebrow, heading, lead and actions. */
export function Copy(props: CopyProps) {
  const rest = omit(props, "align");
  return (
    <div
      {...rest}
      data-slot="copy"
      data-align={props.align === "center" ? "center" : undefined}
    />
  );
}

/** A short line above a heading: a release, a category. */
export function Eyebrow(props: Attrs<HTMLParagraphElement>) {
  return <p {...props} data-slot="eyebrow" />;
}

export type HeadingProps = Attrs<HTMLHeadingElement> & {
  level?: 1 | 2 | 3;
  /** The type scale; by default display for h1, section for h2, item for h3. */
  size?: "display" | "section" | "item";
};

const sizes = { 1: "display", 2: "section", 3: "item" } as const;

export function Heading(props: HeadingProps) {
  const rest = omit(props, "level", "size");
  return (
    <Dynamic
      component={`h${props.level ?? 2}`}
      {...rest}
      data-slot="heading"
      data-size={props.size ?? sizes[props.level ?? 2]}
    />
  );
}

/** The sentence under a heading that says what the section offers. */
export function Lead(props: Attrs<HTMLParagraphElement>) {
  return <p {...props} data-slot="lead" />;
}

/** Buttons or links, the primary one first. */
export function Actions(props: Attrs<HTMLDivElement>) {
  return <div {...props} data-slot="actions" />;
}

/** A framed screenshot, video or illustration. */
export function Media(props: Attrs<HTMLDivElement>) {
  return <div {...props} data-slot="media" />;
}

export type PairProps = Attrs<HTMLDivElement> & {
  /** Puts the second child first on a wide row; stacked, source order holds. */
  flip?: boolean;
};

/** Two children side by side that stack when the row is narrower than
    --pair-wrap. */
export function Pair(props: PairProps) {
  const rest = omit(props, "flip");
  return (
    <div {...rest} data-slot="pair" data-flip={props.flip ? "" : undefined} />
  );
}
