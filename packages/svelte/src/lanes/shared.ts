// Written by scripts/svelte-from-solid.ts from packages/solid/src/lanes.tsx. Change that file and run `bun run svelte`.
import type { Lane, LaneItem } from "@risinghq/ui/lanes";

export type LanesProps = {
  lanes: Lane[];
  /** Names the schedule for assistive technology. */
  label: string;
  /** The first and the last moment shown, in minutes after midnight. */
  start: number;
  end: number;
  /** Draws the line of the present, and dims what is over. */
  now?: number;
  /** Labels the empty stretches still ahead, such as "Free". */
  free?: string;
  /** The shortest empty stretch to label, in minutes. */
  freeFrom?: number;
  /** Minutes between two labels on the axis. */
  every?: number;
  /** Prints a moment. "9:30" by default. */
  format?: (minutes: number) => string;
  /** Turns each item into a button. */
  onSelect?: (item: LaneItem, lane: Lane) => void;
};
