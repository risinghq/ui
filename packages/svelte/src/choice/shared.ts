import type { HTMLButtonAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";
import type { FrameProps } from "../field.ts";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: Content; disabled?: boolean };

export const toChoice = (choice: Choice) =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

export type RadioGroupProps = FrameProps & {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  required?: boolean;
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
};

export type SegmentedControlProps = RadioGroupProps;

export type RadiosProps = RadioGroupProps & {
  kind: "radio-group" | "segmented-control";
};

export type ToggleProps = Without<
  HTMLButtonAttributes,
  "onClick" | "disabled"
> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
};

export type ToggleItem = {
  value: string;
  label: Content;
  /** Names a toggle whose label is an icon or a glyph. */
  "aria-label"?: string;
  disabled?: boolean;
};

export type ToggleGroupProps = {
  /** Names the group. */
  label: string;
  items: ToggleItem[];
  /** Lets more than one toggle be pressed. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  class?: string;
};
