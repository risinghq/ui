// Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`.
import type { OptionEntry } from "@risinghq/ui/options";
import type { HTMLSelectAttributes } from "svelte/elements";

import type { Without } from "../content.ts";
import type { FrameProps } from "../field.ts";

export type Picked = {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  /** The picked value. Null shows the placeholder. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** What it says until a value is picked. */
  placeholder?: string;
};

export type SelectProps = FrameProps &
  Picked & { id?: string; ref?: (el: HTMLSelectElement) => void } & Without<
    HTMLSelectAttributes,
    keyof FrameProps | keyof Picked | "id" | "ref" | "multiple" | "children"
  >;

export type ControlOwnProps = Without<SelectProps, keyof FrameProps>;
