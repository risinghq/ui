// Written by scripts/svelte-from-solid.ts from packages/solid/src/phone.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type PhoneProps = {
  /** What is on the screen. It fills the screen, under the status bar. */
  children?: Content;
  /** The time in the status bar. */
  time?: string;
  /** The colour of the status bar: "light" over a dark screen. */
  tone?: "dark" | "light";
  /** The page is this app: on a real phone the frame goes, and the app fills
   * the window. */
  app?: boolean;
  class?: string;
  style?: string;
};
