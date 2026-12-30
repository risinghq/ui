// Written by scripts/svelte-from-solid.ts from packages/solid/src/listen-button.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ListenButtonProps = {
  /** Whether it listens now. */
  listening: boolean;
  /** Runs when it is pressed, with what it should do. */
  onListeningChange?: (listening: boolean) => void;
  /** Names the button, and stays the same. Defaults to "Listen". */
  label?: string;
  /** Replaces the microphone. */
  icon?: Content;
  /** Replaces the cross shown while it listens. */
  stopIcon?: Content;
  disabled?: boolean;
  class?: string;
};

export const DASHES = Array.from({ length: 8 }, (_, index) => index);
