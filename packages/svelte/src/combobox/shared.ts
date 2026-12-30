// Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`.
import type { OptionEntry } from "@risinghq/ui/options";

import type { Content } from "../content.ts";
import type { FrameProps } from "../field.ts";

export type Picked = {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  /** The value of the picked option, which the form sends. Null is none. */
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

export type ComboboxProps = FrameProps & Picked & { id?: string };
