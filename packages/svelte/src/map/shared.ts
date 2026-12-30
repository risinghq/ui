import type { MapOptions, MapLabels, MapPin, MapArea } from "@risinghq/ui/map";
import type { Snippet } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/map.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";

export type MapViewProps = Without<
  MapOptions,
  "selected" | "onSelect" | "labels"
> &
  Without<SvelteHTMLElements["div"], keyof MapOptions | "children" | "ref"> & {
    /** The id of the pin or area whose popup is open. */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    labels?: Partial<MapLabels>;
    /** The popup of a pin or area. Its label and detail by default. */
    children?: Snippet<[item: MapPin | MapArea]>;
  };

export const KEYS = [
  "label",
  "pins",
  "lines",
  "areas",
  "selected",
  "defaultSelected",
  "onSelectedChange",
  "position",
  "basemap",
  "gestures",
  "language",
  "labels",
  "onReady",
  "children",
] as const;

export const tint = (color: string | undefined) =>
  color ? { "--map-color": color } : undefined;

export const textOf = (spot: MapPin | MapArea) =>
  "text" in spot ? spot.text : undefined;
