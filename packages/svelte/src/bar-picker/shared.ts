// Written by scripts/svelte-from-solid.ts from packages/solid/src/bar-picker.tsx. Change that file and run `bun run svelte`.

export type BarPickerBar = {
  value: string;
  /** Stands under the bar. */
  label: string;
  amount: number;
  /** Stands in the cap. Defaults to the amount. */
  text?: string;
};

export type BarPickerProps = {
  /** Names what is picked, such as "Hour". */
  label: string;
  bars: BarPickerBar[];
  /** The amount of a full bar. Defaults to the largest. */
  max?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: string;
};
