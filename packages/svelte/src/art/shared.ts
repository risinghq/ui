// Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes } from "svelte/elements";

import type { Without, Content } from "../content.ts";
import type { IconNode } from "../icon.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

/** An icon's data, or a short text such as a file type. */
export type Glyph = IconNode | string;

export type VignetteProps = Without<Attrs<HTMLDivElement>, "style"> & {
  /** What the picture shows, for a reader who cannot see it. */
  label: string;
  /** The size the children are laid out at, in pixels. */
  width: number;
  height: number;
  /** The smallest scale. Below it the picture is cropped instead. */
  min?: number;
  fade?: "bottom" | "right" | "corner" | "edges";
};

export type AppWindowProps = Without<Attrs<HTMLDivElement>, "title"> & {
  title?: Content;
  /** Buttons or icons at the end of the bar. */
  actions?: Content;
  /** Draws the three window dots. */
  dots?: boolean;
};

export type FeatureGridProps = Attrs<HTMLDivElement> & { columns?: 2 | 3 };

export type FeatureTileProps = Without<Attrs<HTMLElement>, "title"> & {
  title: string;
  /** The sentence that follows the title. */
  text: Content;
  /** The page the whole tile links to. */
  href?: string;
  badge?: Content;
  /** How many columns the tile takes. */
  span?: 1 | 2 | 3;
  level?: 2 | 3 | 4;
  /** A small label over the title, such as an icon and two words. */
  eyebrow?: Content;
  /** Below the words, the picture runs to the tile's edges. */
  art?: "above" | "below";
  /** The link's words. Without them the link is an arrow. */
  more?: string;
  /** Centres the words. An arrow link has no room beside centred words, so
   * pass `more` for a tile that links. */
  align?: "start" | "center";
};

export type PipelineStep = { label: string; icon?: IconNode };

export type PipelineProps = Attrs<HTMLOListElement> & {
  steps: readonly PipelineStep[];
  /** Draws lines from every step to the block under the row. */
  feedback?: boolean;
};

export type OrbitProps = Attrs<HTMLDivElement> & {
  label: string;
  center?: Content;
  /** The items on each ring, from the outside in. */
  rings: readonly (readonly Glyph[])[];
};

export type IconWallProps = Attrs<HTMLDivElement> & {
  label: string;
  rows: readonly (readonly Glyph[])[];
  center?: Content;
};

export type FlockProps = Attrs<HTMLDivElement> & {
  glyph: Glyph;
  /** Where each copy rests, as percentages of the box: `[x, y]`. */
  points: readonly (readonly [number, number])[];
  /** The side the copies come in from. */
  from?: "left" | "right";
};
