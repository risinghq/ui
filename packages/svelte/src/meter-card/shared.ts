// Written by scripts/svelte-from-solid.ts from packages/solid/src/meter-card.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type MeterCardProps = {
  label: string;
  value: number;
  /** What a full card stands for. Defaults to 100. */
  max?: number;
  /** Stands after the number. Defaults to "%". */
  unit?: string;
  icon?: Snippet;
  class?: string;
  style?: string;
};
