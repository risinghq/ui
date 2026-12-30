import type { ListData, ListItem } from "@ui-sdk/svelte/select";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type SelectProps = FrameProps & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: ListData;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Names the trigger when the field has no visible label. */
  "aria-label"?: string;
};

export type Entry = ListData[number];

export const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;
