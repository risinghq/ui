// Written by scripts/svelte-from-solid.ts from packages/solid/src/level-picker.tsx. Change that file and run `bun run svelte`.

export type LevelPickerProps = {
  /** Names what is measured, such as "Serve". */
  label: string;
  /** How many levels there are, from 1. */
  levels: number;
  value?: number;
  /** The level at the start. Defaults to 0, none reached. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Writes a level. Defaults to the number. */
  format?: (level: number) => string;
  class?: string;
  style?: string;
};
