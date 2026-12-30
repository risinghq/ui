import type { Ticked } from "@risinghq/ui/held";
import type { HTMLInputAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type TickProps<State> = Without<
  HTMLInputAttributes,
  "type" | "role" | "checked" | "defaultChecked" | "disabled" | "ref" | "class"
> & {
  /** Undefined leaves the state to the control. */
  checked?: State;
  defaultChecked?: State;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: Content;
  class?: string;
};

export type CheckboxProps = TickProps<Ticked>;
export type SwitchProps = TickProps<boolean>;
