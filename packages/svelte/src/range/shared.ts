import type { NumberFormat } from "@risinghq/ui/range";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type SliderProps = FrameProps & {
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Runs once a drag or key press ends. */
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the value reads on screen and to screen readers: `Intl.NumberFormat`
   * options, or a function of the value. */
  format?: NumberFormat;
  /** Names the slider when the field has no visible label. */
  "aria-label"?: string;
};

export const percent = (share: number) => `${Math.round(share * 100)}%`;

export type ProgressProps = {
  label: string;
  /** From 0 to 100. `null` shows work of unknown length. */
  value: number | null;
  /** Shows the bar alone, for a row that already says what it measures. The label still names it. */
  hideLabel?: boolean;
  class?: string;
};

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  class?: string;
};
