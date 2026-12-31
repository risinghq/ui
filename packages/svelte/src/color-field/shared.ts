import type { ColorPicker } from "@ui-sdk/svelte/color-picker";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/color-field.tsx. Change that file and run `bun run svelte`.
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
import type { FrameProps } from "../field.ts";

/** Names a screen reader speaks. In place of the WordsProvider's. */
export type ColorLabels = {
  /** The button that opens the panel. */
  open?: string;
  eyeDropper?: string;
  swatches?: string;
};

export type Swatch = { value: string; label: string };

export type Picker = ComponentProps<typeof ColorPicker>;

export const PART_KEYS = [
  "alpha",
  "swatches",
  "placeholder",
  "labels",
] as const;

export type ColorFieldProps = FrameProps &
  Without<Picker, keyof FrameProps | "children"> & {
    /** Adds a slider for how opaque the color is. */
    alpha?: boolean;
    /** Named colors to pick from, such as a brand's. */
    swatches?: Swatch[];
    placeholder?: string;
    labels?: ColorLabels;
  };
