// Written by scripts/svelte-from-solid.ts from packages/solid/src/status-picker.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type StatusOption = {
  value: string;
  /** Names the status, over the choice and to a screen reader. */
  label: string;
  /** An <svg>, shown on the open choice. */
  icon?: Content;
  /** Any CSS colour: the dot's, and the choice's behind its icon. */
  color?: string;
};

export type StatusPickerProps = {
  /** Names what is picked, such as "Your status". */
  label: string;
  options: StatusOption[];
  value?: string;
  /** The status at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** The person's picture: an `Avatar`, or any one element. */
  children: Content;
  class?: string;
};
