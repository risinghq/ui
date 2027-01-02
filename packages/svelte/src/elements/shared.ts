// Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes } from "svelte/elements";

import type { Content, Without } from "../content.ts";
import type { IconNode } from "../icon.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

export type Tone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger";

export const tone = (t?: Tone) => (t === "neutral" ? undefined : t);

export type BadgeProps = Attrs<HTMLSpanElement> & { tone?: Tone };

export type Hue = "blue" | "orange" | "green" | "purple";

export type IconTileProps = Attrs<HTMLSpanElement> & {
  icon: IconNode;
  hue: Hue;
};

export type CardTitleProps = Attrs<HTMLHeadingElement> & {
  /** The heading level; 2 for a card directly under the page title. */
  level?: 2 | 3 | 4;
};

export type StatCorner =
  | {
      delta?: Content;
      /** Colours the delta: up is success, down is danger. */
      trend?: "up" | "down";
      action?: undefined;
    }
  | { action: Content; delta?: undefined; trend?: undefined };

export type StatProps = Attrs<HTMLDivElement> & {
  label: Content;
  value: Content;
  icon?: IconNode;
  hue?: Hue;
  note?: Content;
  chart?: Content;
} & StatCorner;

export type EmptyStateProps = Without<Attrs<HTMLDivElement>, "title"> & {
  icon?: Content;
  title: Content;
  description?: Content;
  actions?: Content;
};

export type SnippetProps = Attrs<HTMLDivElement> & { code: string };

export type NoteProps = Without<Attrs<HTMLDivElement>, "title"> & {
  tone?: Tone;
  title?: Content;
};

export type Crumb = { label: Content; href: string };

export type Point = {
  title: string;
  text?: Content;
  /** A few muted words after the title. */
  tag?: string;
  icon?: IconNode;
  /** The page the whole point links to. */
  href?: string;
};

export type PointListProps = Attrs<HTMLUListElement> & {
  items: readonly Point[];
  /** The most columns a row takes; fewer fit on a narrow page. */
  columns?: 1 | 2 | 3 | 4;
  /** A border round each point, or a rule between the columns. */
  frame?: "none" | "card" | "rule";
  /** Counts the points and puts each number beside its words. */
  numbered?: boolean;
  level?: 2 | 3 | 4;
};

export type Description = { term: Content; detail: Content };
