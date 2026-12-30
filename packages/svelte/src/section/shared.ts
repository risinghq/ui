// Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes } from "svelte/elements";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

export type SectionProps = Attrs<HTMLElement> & {
  /** The width of the page column inside the section. */
  width?: "narrow" | "wide";
};

export type CopyProps = Attrs<HTMLDivElement> & {
  align?: "start" | "center";
};

export type HeadingProps = Attrs<HTMLHeadingElement> & {
  level?: 1 | 2 | 3;
  /** The type scale; by default display for h1, section for h2, item for h3. */
  size?: "display" | "section" | "item";
};

export const sizes = { 1: "display", 2: "section", 3: "item" } as const;

export type PairProps = Attrs<HTMLDivElement> & {
  /** Puts the second child first on a wide row; stacked, source order holds. */
  flip?: boolean;
};
