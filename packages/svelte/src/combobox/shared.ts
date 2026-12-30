import type { ListData, ListItem } from "@ui-sdk/svelte/combobox";

import type { Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type ComboboxProps = FrameProps & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: ListData;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Shown when no option matches. */
  empty?: Content;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

export type Entry = ListData[number];

export const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;
