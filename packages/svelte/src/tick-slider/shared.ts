// Written by scripts/svelte-from-solid.ts from packages/solid/src/tick-slider.tsx. Change that file and run `bun run svelte`.

export type TickSliderProps = {
  /** Names the slider, such as "Servings". */
  label: string;
  min?: number;
  max?: number;
  /** The space between two ticks. */
  step?: number;
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  /** Writes a value as text. Defaults to the number. */
  format?: (value: number) => string;
  /** Runs at each new value, also while the ruler is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
  name?: string;
  disabled?: boolean;
  class?: string;
};
