// Written by scripts/svelte-from-solid.ts from packages/solid/src/pill-slider.tsx. Change that file and run `bun run svelte`.

export type PillSliderProps = {
  /** Names the slider, such as "Trial length". */
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  /** Writes a value as text. Defaults to the number. */
  format?: (value: number) => string;
  /** Runs at each new value, also while the pill is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
  name?: string;
  disabled?: boolean;
  class?: string;
};
