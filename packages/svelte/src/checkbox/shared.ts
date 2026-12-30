import { Checkbox as BaseCheckbox } from "@ui-sdk/svelte/checkbox";
import { Switch as BaseSwitch } from "@ui-sdk/svelte/switch";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type Labelled = {
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: Content;
  class?: string;
};

export type CheckboxProps = Without<
  ComponentProps<typeof BaseCheckbox>,
  "children"
> &
  Labelled;

export type SwitchProps = Without<
  ComponentProps<typeof BaseSwitch>,
  "children"
> &
  Labelled;
